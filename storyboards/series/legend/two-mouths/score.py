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
    def __init__(s): s.x = np.zeros(N)
    def put(s, a, t, g=1.0, until=None, fade=.02):
        i = int(round(t * SR))
        if i < 0: a = a[-i:]; i = 0
        if until is not None:
            n = int(until * SR) - i
            if n <= 0: return
            if n < len(a):
                a = a[:n].copy(); f = min(len(a), int(fade * SR)); a[len(a) - f:] *= np.linspace(1, 0, f)
        a = a[:max(0, N - i)]; s.x[i:i + len(a)] += a * g
B = {k: Buf() for k in ("melody", "strings", "taiko", "knife", "far", "sfx", "chew", "sell")}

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
_tw = [trim_on(lib("jg-twang", k)) for k in (0, 1)]; _twf = [pitch(a[int(.05 * SR):int(.6 * SR)], 60, 200) for a in _tw]
def shamisen(buf, m, t, g=.4, ring=.45, until=None):
    k = 0; a = rs(_tw[k][:int(1.0 * SR)], hz(m) / _twf[k]); n = min(len(a), int(ring * SR)); a = hp(a[:n], 180) * np.linspace(1, 0, n) ** 1.4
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
def play(t0, t1, e, f=ID, oct=0, i0=0, g=.5, koto_=True, shami=0, flute_=0, bass=True, ring=.9, until=None, every=1, bg=1.0):
    """one run of the tune from i0 on the grid t0 + i*e, notes starting before t1. shami: 0 none, 1 answers (2nd half of each group of 4),
    2 every note an octave lower. flute_: 0 none, 1 second line only, 2 all notes."""
    i = i0; n = 0
    while True:
        t = t0 + n * e
        if t >= t1 - 1e-6: break
        m = TUNE[i % 32]; j = i % 32
        if m is not None and n % every == 0:
            mm = f(m) + oct; w = 1 if j % 4 == 0 else .8
            if koto_: koto(B["melody"], mm, t, g * w, ring, until)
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
    play(31.5, 33.6, .25, ID, 0, int(round((31.5 - 19.5) / .25)) % 32, .44, True, 0, 0, False, 1.2)
    koto(B["melody"], 62, 33.6, .5, 2.0, 35.2); koto(B["melody"], 50, 33.6, .35, 2.0, 35.2)
def knife_merry():
    for k in range(int(round((C["knife"][1] - C["knife"][0]) / .5)) + 1): knife(C["knife"][0] + k * .5, .30)
def knife_slow():      # 40.5-42.6 she begins again, very slowly (0.9 s)
    t = 40.5
    while t < 42.55: knife(t, .34); t += .9
def racing():          # 42.6-45.0 double speed (eighth 4 frames), big taiko, stops at the hiss
    e = 4 / 30; play(42.6, 45.0, e, ID, 0, 0, .58, True, 2, 0, True, .5, until=45.0, every=1)
    k = 0
    while 42.6 + k * 2 * e < 45.0 - .05: taiko(42.6 + k * 2 * e, .85 if k % 2 == 0 else .55, 700, .85 if k % 2 == 0 else 1.0, 45.0); k += 1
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
def home():            # 81.2-86.0 HOME: right notes, warm strings under koto, shamisen, flute; the chord holds and fades to 90.2
    play(81.2, 85.2, .25, ID, 0, 0, .5, True, 2, 2, True, 1.2)
    koto(B["melody"], 62, 84.7, .5, 3.0); flute(B["melody"], 62, 84.7, 1.6, .4, att=.08, rel=.6)
    for m, g in ((50, .24), (57, .2), (62, .16), (66, .1)): held(B["strings"], "D", m, 81.2, 5.8, g, att=1.0, rel=3.0)   # to ~90.0 fade
    held(B["strings"], "D", 38, 81.2, 5.8, .26, att=1.0, rel=3.0)
def opening_again():   # 92.5-96.0 exactly the opening bars (idx 0-13); the last note (idx 14, 96.0) never plays; hard stop at 96.0
    play(92.5, 96.0, .25, ID, 0, 0, .5, True, 1, 1, True, .9, until=96.0)

# ---------------------------------------------------------------- the real sounds (sfx)
def S(i, t, g=.5, k=0, d=None, rate=1.0, start=0.0, lo=None, hi=None, buf="sfx", until=None, boost=None, tail=.03):
    a = lib(i, k); a = a[int(start * SR):]
    if d: a = a[:int(d * SR * rate)]
    if hi: a = hp(a, hi)
    if lo: a = lp(a, lo)
    if boost: a = bump(a, *boost)
    a = rs(a, rate) if rate != 1.0 else a
    n = len(a); f = min(n // 2, int(tail * SR)); a = a.copy(); a[n - f:] *= np.linspace(1, 0, f); a[:min(64, n)] *= np.linspace(0, 1, min(64, n))
    B[buf].put(a, t, g, until)
def SF(i, t0, t1, g=.4, k=0, start=0.0, **kw):  # a take squeezed or stretched to fill the cue window t0..t1
    a = lib(i, k)[int(start * SR):]; a = fit(a, t1 - t0)
    if kw.get("hi"): a = hp(a, kw["hi"])
    if kw.get("lo"): a = lp(a, kw["lo"])
    f = min(len(a) // 3, int(.06 * SR)); a = a.copy(); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); B[kw.get("buf", "sfx")].put(a, t0, g)
def bed(i, t0, t1, g, k=0, start=0.0, fi=.5, fo=.5, lo=None, hi=None):
    a = lib(i, k)[int(start * SR):]; n = int((t1 - t0) * SR); a = sustain(a, n, .4) if len(a) < n + 10 else a[:n]
    if hi: a = hp(a, hi)
    if lo: a = lp(a, lo)
    B["sfx"].put(a * env(n, fi, fo), t0, g)
# wet chewing: the cow's chews (hk-cow), found as energy peaks, slowed a little and brought up close (rich, a bit too close)
_cow = lib("hk-cow", 0); _w = int(.012 * SR); _e = np.sqrt(np.convolve(_cow ** 2, np.ones(_w) / _w, "same")); _ev = []
_ee = _e.copy()
while len(_ev) < 8:
    j = int(np.argmax(_ee))
    if _ee[j] < .12 * _e.max(): break
    _ev.append(j); _ee[max(0, j - int(.25 * SR)):j + int(.25 * SR)] = 0
_ev = sorted(_ev)
def chew(t, g=1.0):
    j = _ev[int(round(t * 2)) % len(_ev)]; a = _cow[max(0, j - int(.05 * SR)):j + int(.3 * SR)]; a = rs(a, .85); a = bump(a, 200, 7, .8); a = lp(a, 4500)
    a = a * np.linspace(1, 0, len(a)) ** .7; a[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR)); B["chew"].put(a / np.abs(a).max(), t, g * .9)
def lick(t0, t1, g=.6):
    a = lib("sip", 0); a = bump(rs(a, .7), 400, 5); a = fit(a, t1 - t0 + .2); f = int(.05 * SR); a = a.copy(); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); B["sfx"].put(a, t0 - .05, g)
    b = rs(lib("blep", 0), .6); B["sfx"].put(b, t0 + (t1 - t0) * .5, g * .5)
def burp(t, g=1.0):
    a = lib("low-breath", 0)[int(.12 * SR):int(.75 * SR)]; a = rs(a, .5); a = lp(a, 700); n = int(.42 * SR); a = a[:n] * np.exp(-np.arange(n) / (.13 * SR))
    a[:int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR)); gur = rs(lib("blep", 0), .45); gur = lp(gur, 900)
    B["sfx"].put(a / np.abs(a).max(), t, g); B["sfx"].put(gur / np.abs(gur).max(), t + .05, g * .5)
def plip(t, g=.5, coin=False):
    a = lib("vl-drip", 0)[:int(.22 * SR)]; a = a * np.linspace(1, 0, len(a)) ** .5; B["sfx"].put(a / np.abs(a).max(), t, g)
    if coin: S("coin-jar", t + .02, g * .4, 1, d=.3, rate=.9)

def sounds():
    for t in C["chew"]: chew(t)
    for t in (95.3, 95.8): chew(t)
    plip(C["dropLand"], .55)
    for a0, a1 in C["lick"]: lick(a0, a1)
    # hair on wood 5.7-10 (dry, close)
    S("dr-hair-hiss", 5.7, .42, 0, hi=300); S("dr-brush-scrape", 6.9, .3, 0, d=1.4); S("dr-hair-hiss", 8.3, .4, 1, hi=300); S("dr-brush-scrape", 9.0, .25, 1, d=1.0)
    SF("dr-cloth-rasp", *C["fishPush"], .25, 0); S("tk-tik", C["fishGrip"], .3, 0); SF("dr-hair-hiss", C["fishGrip"] + .05, C["fishPull"] + .3, .45, 1, hi=300)
    S("low-breath", C["breathOut"], .5, 1, d=1.0, rate=1.25)
    SF("hk-hatch", *C["scrape"], .55, 0, start=.5); SF("dr-hair-hiss", C["turn"], C["turn"] + 1.0, .35, 0, hi=500)
    SF("jg-tatami", 15.6, 17.0, .3, 0, start=.5); S("broom-sweep", C["pull1"], .3, 0, d=.8)
    S("sack-thump", C["land"], .6, 0, d=.5, lo=1200); SF("cg-iron-hiss", C["burnDoor"], C["burnDoor"] + .9, .38, 0)
    bed("hs-crickets", 17.0, 19.4, .14, 0, fi=.6, fo=.3)
    SF("hs-shoji-slide", *C["doorOpen"], .55, 0, start=.3)
    burp(C["burp"], 1.0)
    SF("dr-cloth-rasp", *C["armFeel"], .22, 1); SF("dr-cloth-rasp", *C["wipe"], .25, 0)
    S("campfire-crackle", 38.0 - 1.1, .55, 0, d=1.5, lo=6000, until=39.4)
    S("dr-cloth-rasp", C["bow"], .18, 1, d=.6, rate=1.3)
    SF("dr-hair-hiss", *C["fan"], .5, 1, hi=300); SF("hs-shoji-slide", *C["doorSlide"], .5, 1, start=.2)
    SF("dr-hair-hiss", 42.7, 44.6, .3, 0, hi=400)
    t, i = C["run"][0], 0
    while t < C["run"][1] - .1: S("step-wood", t, .3, i % 2, d=.3, lo=3000); t += .26 + (i % 3) * .02; i += 1
    SF("cg-iron-hiss", *C["burnHouse"], .45, 1)
    S("branch-snap", C["sprigTear"], .25, 0, rate=1.2); S("dr-cloth-rasp", C["sprigTear"] + .05, .2, 0, d=.5)
    t = 52.9; i = 0
    while t < 58.2: S("step-wood", t, .2, i % 2, d=.35, lo=1500); t += .85 + (i % 2) * .05; i += 1       # his bare feet on wood
    bed("bs-fire", 52.4, 58.8, .07, 0, fi=.3, fo=.1, lo=3000)                                          # embers
    SF("dr-cloth-rasp", C["irisSlip"], C["irisSlip"] + .5, .15, 0); S("hs-paper-tap", C["irisLand"], .35, 0)
    SF("dr-hair-hiss", C["hairBehind"], 58.6, .38, 1, hi=300); SF("pearls-rattle", *C["rattle"], .5, 0)
    S("golem-attic-thud", C["tubBoom"], .8, 0, lo=450); taiko(C["tubBoom"], .75, 260, .7, buf="sfx")
    for k in range(11):   # coins rattle in time on the march steps, 63.1-69.1
        t = 63.1 + k * .6
        if t < 69.2: S("coin-jar" if k % 2 == 0 else "pearls-rattle", t, .28 if k % 2 == 0 else .2, k % 2, d=.35)
    S("wood-door-creak", C["branchHand"], .35, 0, start=.5, d=1.2, rate=1.15); SF("pearls-rattle", C["boxSlip"], C["boxSlip"] + .5, .4, 1)
    SF("dr-hair-hiss", *C["boxUp"], .35, 0, hi=300)
    S("crunch", C["bite"], 1.0, 0, rate=.75); S("crunch", C["bite"] + .12, .6, 1, rate=.7); SF("pearls-rattle", C["bite"] + .08, C["bite"] + .9, .6, 0)
    SF("dr-cloth-rasp", *C["faceTurn"], .2, 1); S("jg-tatami", C["dive"] - .1, .35, 0, d=.6, start=.8); S("sack-thump", C["dive"] + .05, .3, 1, d=.4, lo=1500)
    SF("cg-iron-hiss", 77.3, 77.9, .5, 0); SF("cg-iron-hiss", 77.9, 78.9, .45, 1); SF("dr-hair-hiss", 77.3, 78.9, .3, 1, hi=1500)   # hiss, hiss, burning thread
    bed("car-waves", 77.0, 79.2, .09, 0, fi=.3, fo=.4, lo=1100, hi=120); bed("night-insects", 77.0, 79.4, .22, 0, fi=.4, fo=.4)
    for k, t in enumerate(C["sell"]):
        S("coin-jar", t, .45, k % 2, d=.4, buf="sell"); S("dr-cloth-rasp", t, .22, k % 2, d=.5, rate=1.2, buf="sell")   # coin + a bunch of iris
    bed("cl-morning", 86.0, 88.8, .3, 0, fi=.5, fo=.12)
    bed("night-insects", 88.7, 89.65, .22, 0, fi=.1, fo=.05)
    SF("wa-paper", *C["leafFall"], .1, 0, hi=1800)
    plip(C["dropLast"], .5, coin=True)

def drums_tracks():
    knife_merry(); knife_slow()
    for t in C["ton"]: knife(t, .5)
    taiko(58.7, .9, 330, .7)       # the first deep drum (grab)

# ---------------------------------------------------------------- build
merry_open(); one_low_string(); wrong(); fish_back(); thin(); deep_string(); merriest()
racing(); flute_phrase(); low_string_49(); march(); march_double(); far_tune(); home(); opening_again()
drums_tracks(); sounds()

# "further away" march from 69.3 (own buffer): dull, quieter, a short far echo
far = lp(B["far"].x, 800); far = far * .55
for ms, g in ((140, .3), (290, .16)): k = int(ms * SR / 1000); far[k:] += far[:-k] * g
B["far"].x = far
music = B["melody"].x + B["strings"].x + B["taiko"].x + B["knife"].x + B["far"].x
d = np.zeros_like(music)                                         # a small wooden room
for ms, g in ((23, .22), (37, .17), (59, .12), (83, .08)): k = int(ms * SR / 1000); d[k:] += music[:-k] * g
music = music + d
def gate(x, a, b, ed=.01):  # true silence a..b (the two real silences + no music 77-79.2)
    i, j, e = int(a * SR), int(b * SR), int(ed * SR); m = np.ones(len(x)); m[i:j] = 0; m[i - e:i] = np.linspace(1, 0, e); m[j:j + e] = np.linspace(0, 1, e); return x * m
for a, b in ((35.2, 40.42), (52.4, 58.6), (77.0, 79.2)): music = gate(music, a, b)
music = np.tanh(music * 1.1) / 1.1
music *= .9 / np.abs(music).max()
sfx = B["sfx"].x + B["chew"].x + B["sell"].x
sfx = np.tanh(sfx * .9) / .9
def wav(p, x):
    x = np.asarray(x[:int(END * SR)], np.float32); n = len(x) * 4
    with open(p, "wb") as f:
        f.write(b"RIFF" + struct.pack("<I", 36 + n) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 3, 1, SR, SR * 4, 4, 32) + b"data" + struct.pack("<I", n) + x.tobytes())
wav(OUT + "/music.wav", music); wav(OUT + "/sfx.wav", sfx)
wav(OUT + "/tracks/knife.wav", B["knife"].x); wav(OUT + "/tracks/taiko.wav", B["taiko"].x)
wav(OUT + "/tracks/chew.wav", B["chew"].x); wav(OUT + "/tracks/sell.wav", B["sell"].x)
print("score ok: music peak %.2f sfx peak %.2f" % (np.abs(music).max(), np.abs(sfx).max()))
