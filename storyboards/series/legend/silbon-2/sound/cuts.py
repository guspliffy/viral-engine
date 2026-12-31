#!/usr/bin/env python3
# El Silbón (new film): THE SOUND, part 1: tools, recordings, THE WHISTLE and every effect cut. Everything sits on ../timing.json; nothing is typed by hand.
#   /tmp/vv/bin/python cuts.py setup      fetches recordings and instruments (once)          cuts.py check   the transcriber listens to every effect cut (human words = fault)
#   then: score.py (the music), mix.py (all of it)
# RECORDINGS: all CC0. freesound numbers below (the licence is read on the page before a file is saved) and assets/sfx/real (FSD50K, CC0). No synth, no drone.
#   WHISTLE 754956 "whistle, created by mouth, breathing in and out" (CC0): four long single notes from human lips; one of them is bent into our own seven notes
#   DOG 452180 bark yelp small dog (CC0) | 635114 dog crying (CC0) | the rest assets/sfx/real       WADING 321594 shallow river (CC0)       LAUGH 209210 Toddler's Laugh (CC0)
#   TREES 797991 and 797994 tree creak (CC0) | 95264 creaks inside a dried out tree (CC0) | 811912 breaking tree branches (CC0) | 743618 bamboo stick on a dead tree (CC0)
#   ROPE 664929 rope leathery creaking (CC0) | 734598 leather creak soft (CC0)       CLOTH 757519 ripping a cloth (CC0) | 449126 fabric ripping (CC0)       FLAME 826338 candle flame flickers (CC0)
#   CUATRO 180326 Acoustic Venezuelan Cuatro (CC0): only single strums, never its tunes
# INSTRUMENTS: strings, brass, drums, maracas VSCO 2 CE (CC0) github.com/sgossner/vsco-2-ce | ukulele FreePats (CC0) github.com/freepats/ukulele1 | Spanish classical guitar FreePats (CC0)
import glob, html, importlib.util, json, os, re, subprocess, sys, warnings
import numpy as np
from scipy.signal import butter, sosfiltfilt, sosfilt, fftconvolve
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); os.chdir(ROOT)
W = "out/legend-slb-sound/"; RAW = W + "fs/"; INST = W + "inst/"; W = W + "test/" if os.environ.get("SLB_TIMING") else W; os.makedirs(W, exist_ok=True); VO = "out/legend-slb/vo/"; os.makedirs(RAW, exist_ok=True)
spec = importlib.util.spec_from_file_location("hc", "tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(os.environ.get("SLB_TIMING") or HERE + "/../timing.json")); Q, LN, END = TJ["cues"], TJ["lines"], TJ["end"]; SH = {s["shot"]: s for s in TJ["shots"]}
S = lambda n, d=0.: SH[n]["t0"] + d
E = lambda n, d=0.: SH[n]["t1"] + d
FR = lambda n, k: next(f[1] for f in SH[n]["framings"] if f[0] == k)
ve = lambda k: LN[k]["voEnd"]; at = lambda k: LN[k]["at"]; WD = lambda k, n: LN[k]["words"][n][1]
word = lambda k, w: next(q[1] for q in LN[k]["words"] if q[0].strip(".,!?").lower() == w)
N = int(round(END * SR)); T = np.arange(N) / SR
db = lambda v: 10 ** (v / 20)
bp = lambda x, a, b, o=2: sosfiltfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x, axis=0)
hp = lambda x, f, o=2: sosfiltfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
lp = lambda x, f, o=2: sosfiltfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
KW = np.array([[1.5308412300503478, -2.6509799951547297, 1.1690790799215869, 1, -1.6636551132560204, .7125954280732254], [1, -2, 1, 1, -1.9891696736297957, .9891990357870394]])
kw = lambda x: sosfilt(KW, x, axis=0)                              # K-weighting (BS.1770) at 44.1 kHz
MEM = {}
def fetch(i):
    p = f"{RAW}{i}.ogg"
    if os.path.exists(p): return p
    get = lambda u: subprocess.run(["curl", "-sL", "-m", "80", u], capture_output=True).stdout
    t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
    if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0")
    open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq"))); return p
def rd(i, ch=1):
    if (i, ch) not in MEM:
        p = fetch(i) if isinstance(i, int) else i if "/" in i else None
        if p is None: g = sorted(glob.glob(f"assets/sfx/real/{i.rsplit('-', 1)[0]}/{i}.ogg")) or sorted(glob.glob(f"assets/sfx/**/{i}*.*", recursive=True)); p = g[0]
        a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
        MEM[(i, ch)] = a.reshape(-1, 2) if ch == 2 else a
    return MEM[(i, ch)]
def curve(keys):                                                   # [(second, dB)] -> gain; None = silence
    t, v = zip(*keys); return db(np.interp(T, t, [-90 if q is None else q for q in v])) * (np.interp(T, t, [0 if q is None else 1 for q in v]) > .001)
def bed(i, a=0., b=None, lo=60, hi=15000):                         # a looped stereo bed, 0 dB rms, joints crossfaded
    x = rd(i, 2)[int(a * SR):int(b * SR) if b else None]; x = lp(hp(x, lo), hi); n = min(SR, len(x) // 3); L = len(x) - n; w = np.linspace(0, 1, n)[:, None]; y = x[:L].copy(); y[:n] = y[:n] * np.sqrt(w) + x[L:] * np.sqrt(1 - w)
    y = np.tile(y, (int(np.ceil(N / L)), 1))[:N]; return y / np.sqrt((y ** 2).mean())
def ir(sec, dec, lo, hi, seed): r = np.random.RandomState(seed); n = int(sec * SR); h = bp(r.randn(n, 2) * np.exp(-np.arange(n) / SR * dec)[:, None], lo, hi); return h / np.sqrt((h ** 2).sum(0))
HUT, PLAIN = ir(.35, 16, 200, 5000, 9), ir(2.4, 2.4, 250, 3000, 4)
def wet(x, h, g): return np.stack([fftconvolve(x if x.ndim == 1 else x[:, c], h[:, c]) for c in (0, 1)], 1) * g
def st(x, pan=0.): return np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414 if x.ndim == 1 else x
def lay(buf, t, x):
    i = int(round(t * SR)); x = st(x)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: buf[i:i + n] += x[:n]
def fade(x, a=.004, b=.05): x = x.copy(); n, m = max(1, min(len(x), int(a * SR))), max(1, min(len(x), int(b * SR))); sh = (slice(None),) + (None,) * (x.ndim - 1); x[:n] *= np.linspace(0, 1, n)[sh]; x[-m:] *= (np.linspace(1, 0, m) ** 1.5)[sh]; return x
def runmax(e, n): c = np.concatenate([[0.], np.cumsum(e)]); n = min(n, len(e)); return max(0., (c[n:] - c[:-n]).max()) / n   # loudest stretch of n samples, mean power
def lvl(x, d, w=.4): m = x if x.ndim == 1 else x.mean(1); return x * db(d) / (np.sqrt(runmax(m * m, int(w * SR))) + 1e-12)
def rise(x): e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "same")); g = e - np.concatenate([np.zeros(176), e])[:len(e)]; return int(np.argmax(g)) / SR
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def cut(i, a=0., n=None, lo=70, hi=15000, r=1.): x = rd(i)[int(a * SR):int((a + n) * SR) if n else None]; x = lp(hp(x, lo), hi) if hi < 15000 else hp(x, lo); return speed(x, r) if r != 1 else x

# ==== THE WHISTLE. One long note from human lips (it wavers by itself), bent through our own seven notes: la si do# re mi fa# sol# (the scale of A up from A5: seven steps "do re mi fa sol la si").
# Real slides between the notes, a small dip of air at each, the last note hangs and falls off. Then very far away: highs gone, the air makes it swim, the plain answers. Always the same loudness.
DO = 81; NOTES = [0, 2, 4, 5, 7, 9, 11]; ON = [0, .27, .52, .80, 1.05, 1.33, 1.62]; WLEN = 2.36
TAKES = [(.90, 3.45, 85.8), (4.80, 3.55, 85.2), (9.03, 2.9, 85.8)]  # second, length, pitch
def lips(k=0):
    a, n, base = TAKES[k % 3]; r = np.random.RandomState(40 + k % 3); x = rd(754956)[int(a * SR):int((a + n) * SR)]; m = int(WLEN * SR); t = np.arange(m) / SR
    on = np.array(ON) + np.r_[0, r.uniform(-.018, .018, 6)]; tune = r.uniform(-.13, .13, 7); p = np.full(m, NOTES[0] + tune[0]); amp = np.ones(m)
    for j in range(1, 7):
        g = 1 / (1 + np.exp(-(t - on[j]) / .011)); p = p * (1 - g) + (NOTES[j] + tune[j]) * g; amp *= 1 - .62 * np.exp(-((t - on[j]) / .024) ** 2)
    p += -.35 * np.exp(-t / .03) - 1.7 * np.clip((t - WLEN + .5) / .5, 0, 1) ** 2.2 + .10 * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - on[6] - .15) / .3, 0, 1)
    pos = np.cumsum(2 ** ((DO + p - base) / 12)); y = np.interp(pos, np.arange(len(x)), x)
    air = bp(np.resize(rd("breath-slow-01")[int(.2 * SR):int(1.0 * SR)], m), 900, 4200); e = np.sqrt(np.convolve(y * y, np.ones(882) / 882, "same")); y = y + air / np.sqrt((air ** 2).mean()) * e * .16
    return fade(y * amp * np.interp(t, [0, .05, on[6], WLEN - .5, WLEN], [.5, 1, 1.05, .8, .0]), .012, .12)
def far(k=0):                                                       # -> stereo, about WLEN + 2 s, loudness 0 dB (K-weighted, over the phrase)
    y = lips(k); y = lp(hp(y, 620, 2), 2300, 1); r = np.random.RandomState(70); sw = np.interp(np.arange(len(y)) / SR, np.arange(0, 4, .11), db(np.convolve(r.randn(37), [.25, .5, .25], "same")[:37] * 1.6)); y = y * sw
    z = np.concatenate([st(y * .62, -.12), np.zeros((int(2.2 * SR), 2))]); h = wet(y, PLAIN, .75); z[:len(h)] += h[:len(z)]
    for d, g, pan in ((.23, .20, .6), (.51, .15, -.7), (.94, .08, .35)): i = int(d * SR); q = st(lp(y, 1500, 1) * g, pan); z[i:i + len(q)] += q[:len(z) - i]
    return z / np.sqrt((kw(z[:int(WLEN * SR)]) ** 2).mean() * 2)

# ==== THE EFFECT CUTS. name -> sound (mono). check() listens to all of them
def onsets(i, n, gap=.16, lo=60, a=0., b=None):                    # the n strongest separate hits of a recording: seconds
    x = hp(rd(i), lo)[int(a * SR):int(b * SR) if b else None]; h = 220; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); f = np.maximum(0, e[1:] - e[:-1]); out = []
    for k in np.argsort(-f):
        if all(abs(k - q) * h / SR > gap for q in out): out.append(k)
        if len(out) == n: break
    return [a + max(0, k * h / SR - .012) for k in sorted(out)]
def many(i, n, d, gap=.16, a=0., b=None, **k): return [cut(i, t, d, **k) for t in onsets(i, n, gap, a=a, b=b)]
def stick(r=1.): a = cut("taps-wood-01", 0, .16, 260, r=.86 * r); b = cut("taps-wood-01", .92, .2, 260, r=.93 * r); a, b = a / np.abs(a).max(), b / np.abs(b).max(); d = int((.052 - rise(b) + rise(a)) * SR); y = np.zeros(d + len(b) + len(a)); y[:len(a)] += a; y[d:d + len(b)] += b * .55; return y
def build():
    C = dict(stick=stick(), growl=cut("growl-dog-01", 3, 3.4, 70), growl2=cut("growl-dog-02", 4.15, .95, 70), growl3=cut("growl-dog-01", 0, 2.1, 70), tug=cut("dog-tug-01", 3.9, 2.0, 70), tug2=cut("dog-tug-01", 1.5, 1.3, 70),
        whine=cut("dog-whine-01", 1.45, 1.25, 200), whine2=cut("dog-whine-02", 2.35, .7, 200), whine3=cut("dog-whine-01", .2, 1.05, 200), bark=cut("dog-bark-close-02", 0, 1.35, 120), bark2=cut("dog-bark-close-01", 0, .6, 120), bark3=cut("dog-bark-close-02", 2.8, 1.2, 120),
        barkfar=cut("dog-bark-far-01", 2.45, .6, 200), pant=cut("dog-pant-01", .2, 2.6, 120), sniff=cut("dog-sniff-01", .75, .9, 120), snarl=cut("growl-throat-02", .5, 2.2, 90), snarl2=cut("growl-throat-02", 2.4, 2.2, 90, r=1.12), snap=cut("growl-throat-01", 0, .45, 80, r=1.15),
        yelp=cut(452180, .84, .62, 250), cry=cut(635114, .08, .85, 250), cry2=cut(635114, 2.5, .9, 250),
        rip=cut("cloth-tear-02", .2, 1.2, 150), rip2=cut("cloth-tear-01", 1.3, .55, 150), ripshort=cut("cloth-tear-03", .42, .5, 150), ripbig=cut(757519, 2.2, 1.6, 90), riplong=cut(449126, 6.0, .8, 100),
        sack=cut("cloth-flap-01", .1, .9, 60), sack2=cut("cloth-flap-01", 2.1, .8, 60), flap=cut("cloth-flap-01", 3.6, 1.0, 60), rustle=cut("mp-rustle-01", .05, .68, 150, 6500), rustle2=cut("dry-rustle-03", .24, .5, 120, 6500), rustle3=cut("iz-cloth-03", 0, .34, 150, 6500), draw=cut("dry-rustle-01", 1.95, .5, 150, 6000), cinch=cut("vl-cloth-throw-01", 0, .4, 100, 6000),   # dry cloth: "cloth-wring" is wet cloth, Gemini heard splashing
       
        rope=cut(664929, 2.25, 1.0, 120), rope2=cut(664929, 3.2, 1.1, 120), hammock=cut(664929, .7, 1.4, 120), leather=cut("leather-rub-01", 2.2, .5, 100), leather2=cut(734598, 1.0, 1.2, 100), leather3=cut(734598, 13.0, 1.3, 100),
        tree=cut(797991, .2, 2.7, 50), tree2=cut(797994, .5, 2.0, 50), dead=cut(95264, 1.4, 1.6, 50), dead2=cut(95264, 8.2, 1.7, 50), branch=cut(811912, 0.55, 1.1, 90), branch2=cut(811912, 3.05, 1.0, 90), crack=cut("branch-crack-01", 0, .5, 120), crack2=cut("wood-crack-01", 1.4, .6, 90), twig=cut("stick-snap-02", .2, .5, 120),
        kick=cut("body-fall-01", 0, .5, 45), kick2=cut("thump-three-01", 1.95, .3, 45), drum1=cut("hand-pat-01", 0, None, 60), pat=cut("hand-pat-02", 0, None, 60),
        laugh=cut(209210, .95, .58, 220), wade=cut(321594, 2.0, 2.6, 90), wade2=cut(321594, 11.0, 2.2, 90), gasp=cut("gasp-03", 0, .5, 200), held=cut("gasp-02", 0, .6, 200), shiver=cut("breath-scared-02", 1.45, 1.6, 150), small=cut("breath-scared-02", 4.2, 1.5, 150),
        run=cut("breath-panic-01", 2.35, 1.1, 90), run2=cut("breath-panic-01", 4.0, .9, 90), slow=cut("breath-slow-02", 2.55, 1.6, 40, r=.62), slow2=cut("breath-slow-02", .1, .8, 40, r=.62), wetlid=cut("flesh-squelch-01", 0, .35, 200, 5000), cup=cut("spoon-cup-01", 0, .5, 300), jaw=cut("lick-01", 0, .4, 200),
        door=cut("door-creak-real-04", 0, 1.6, 90), straw=cut("steps-dry-grass-01", .5, .5, 300), whip=cut("run-wet-grass-01", .1, .5, 500), gust=cut("wind-gust-01", .5, 4., 60), flame=cut(826338, 0, 1.2, 60))
    for k, v in (("dirt", many("run-dirt-01", 8, .3, .3, b=3.0)), ("grass", many("steps-dry-grass-01", 5, .32, .3)), ("foot", many("barefoot-run-01", 12, .22, .32, lo=45))): C.update({f"{k}{j}": x for j, x in enumerate(v)})
    return C
def wav(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(1 if x.ndim == 1 else 2), "-i", "-", "-c:a", "pcm_s24le", p], input=x.astype(np.float32).tobytes(), check=True)
def ears(name="small.en"):
    sys.path.insert(0, "/tmp/a1py"); from faster_whisper import WhisperModel; return WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=2, download_root=W + "asr")
def check(only=()):
    m = ears(); bad = 0
    for k, x in [q for q in build().items() if not only or q[0] in only] + [("whistle", far(0)[:int(3 * SR)].mean(1))]:
        y = np.interp(np.arange(int(max(1.2, len(x) / SR) * 16000)) / 16000, np.arange(len(x)) / SR, lp(x, 7500), right=0); y = (y / np.abs(y).max() * .5).astype(np.float32)
        s = [(q.text.strip(), round(q.no_speech_prob, 2), round(q.avg_logprob, 2)) for q in m.transcribe(y, language="en", vad_filter=True, beam_size=1)[0]]
        if s: bad += 1; print("HEARD", k, s)
    print("effect cuts checked; with something heard:", bad)
if __name__ == "__main__":
    a = sys.argv[1] if len(sys.argv) > 1 else ""
    if a == "setup": print("clone github.com/sgossner/vsco-2-ce and github.com/freepats/ukulele1, unpack freepats.zenvoid.org SpanishClassicalGuitar SFZ+FLAC into", INST, "(vsco, uke, guitar)")
    if a in ("setup", "check"): C = build(); print(len(C), "cuts"); 
    if a == "check": check(sys.argv[2:])
