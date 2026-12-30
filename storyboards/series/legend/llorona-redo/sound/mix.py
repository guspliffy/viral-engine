#!/usr/bin/env python3
# La Llorona: THE SOUND, one file. Everything sits on timing.json. No synth, no drone: recordings and played instruments only, all CC0.
#   /tmp/vv/bin/python storyboards/series/legend/llorona-redo/sound/mix.py [out.wav]      (needs numpy, scipy, ffmpeg)
# RECORDINGS (freesound, CC0; fetched into out/legend-llr/fs, the licence is read there first)
#   RIVER  436576 "Flooded river" | 801042 "FloodedWaterFlow_UnderBridge" | 572463 "Strong mountain stream"     RAIN 467173 "Rain ... under stone bridge"
#   MAMA'S CRYING 171946 "womancrying" (breathless bursts)     WET CLOTH 74488 "Wet Towel Floor Impact"     the rest: assets/sfx/real (FSD50K, CC0) and assets/sfx
# INSTRUMENTS: strings VSCO 2 CE (CC0) out/instruments/vsco | nylon guitar FreePats Spanish classical guitar (CC0) out/instruments/guitar
# IDEAS: her sound is SILENCE THAT SPREADS: the nearer the pale shape, the quieter crying and river; at stop21 all of it is cut on one frame.
#   The pale thing = one bowed cello note, D, from picture to picture nearer (louder, brighter, drier).
#   The lullaby (our own, no known tune) falls B to G like a mother calling a name: hummed once in 8, whole on the guitar in 18, one wrong note when the last finger closes.
import glob, html, importlib.util, json, os, re, subprocess, sys, warnings
import numpy as np
from scipy.signal import butter, sosfiltfilt, fftconvolve
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); os.chdir(ROOT)
spec = importlib.util.spec_from_file_location("hc", "tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi; RAW = "out/legend-llr/fs/"; VO = "out/legend-llr/vo/"; OUT = sys.argv[1] if len(sys.argv) > 1 else "out/legend-llr/mix-1x.wav"
TJ = json.load(open(HERE + "/../timing.json")); Q, LN, END = TJ["cues"], TJ["lines"], TJ["end"]; SH = {s["shot"]: s for s in TJ["shots"]}
S = lambda n, d=0.: SH[n]["t0"] + d
E = lambda n, d=0.: SH[n]["t1"] + d
FR = lambda n, k: next(f[1] for f in SH[n]["framings"] if f[0] == k)
N = int(round(END * SR)); T = np.arange(N) / SR; STOP, FLOW = Q["stop21"], Q["flow27"]
STEMS = {k: np.zeros((N, 2)) for k in ("vo", "wet", "water", "cry", "music", "fx")}; RMS = {}
db = lambda v: 10 ** (v / 20)
bp = lambda x, a, b, o=2: sosfiltfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x, axis=0)
hp = lambda x, f, o=2: sosfiltfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
lp = lambda x, f, o=2: sosfiltfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
MEM = {}
def fetch(i):
    p = f"{RAW}{i}.ogg"; os.makedirs(RAW, exist_ok=True)
    if os.path.exists(p): return p
    get = lambda u: subprocess.run(["curl", "-sL", "-m", "80", u], capture_output=True).stdout
    t = get(f"https://freesound.org/s/{i}/").decode("utf8", "ignore"); lic = re.search(r"creativecommons\.org/([^\"\s<]*)", t); og = re.search(r'data-ogg="([^"]*)"', t)
    if not lic or "publicdomain/zero" not in lic[1]: sys.exit(f"{i}: not CC0")
    open(p, "wb").write(get(html.unescape(og[1]).replace("-lq", "-hq"))); return p
def rd(i, ch=1):
    if (i, ch) not in MEM:
        p = fetch(i) if isinstance(i, int) else i if "/" in i and i.endswith((".wav", ".flac")) else None
        if p is None: g = sorted(glob.glob(f"assets/sfx/real/{i.rsplit('-', 1)[0]}/{i}.ogg")) or sorted(glob.glob(f"assets/sfx/{i}.*")) or sorted(glob.glob(f"assets/sfx/**/{i}*.*", recursive=True)); p = g[0]
        a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
        MEM[(i, ch)] = a.reshape(-1, 2) if ch == 2 else a
    return MEM[(i, ch)]
def curve(keys):                                                   # [(second, dB)] -> gain; None = silence
    t, v = zip(*keys); return db(np.interp(T, t, [-90 if q is None else q for q in v])) * (np.interp(T, t, [0 if q is None else 1 for q in v]) > .001)
def bed(i, a=0., b=None, lo=60, hi=15000):                         # a looped stereo bed, loudness 0 dB rms, joints crossfaded over a second
    x = rd(i, 2)[int(a * SR):int(b * SR) if b else None]; x = lp(hp(x, lo), hi); n = SR; L = len(x) - n; w = np.linspace(0, 1, n)[:, None]; y = x[:L].copy(); y[:n] = y[:n] * np.sqrt(w) + x[L:] * np.sqrt(1 - w)
    y = np.tile(y, (int(np.ceil(N / L)), 1))[:N]; return y / np.sqrt((y ** 2).mean())
def ir(sec, dec, lo, hi, seed): r = np.random.RandomState(seed); n = int(sec * SR); h = bp(r.randn(n, 2) * np.exp(-np.arange(n) / SR * dec)[:, None], lo, hi); return h / np.sqrt((h ** 2).sum(0))
VAULT, VALLEY = ir(.7, 9, 180, 4500, 9), ir(2.6, 2.2, 250, 3000, 4)
def wet(x, h, g): return np.stack([fftconvolve(x if x.ndim == 1 else x[:, c], h[:, c]) for c in (0, 1)], 1) * g
def st(x, pan=0.): return np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414 if x.ndim == 1 else x
def lay(k, t, x):
    i = int(round(t * SR)); x = st(x)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: STEMS[k][i:i + n] += x[:n]
def fade(x, a=.004, b=.05): x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); sh = (slice(None),) + (None,) * (x.ndim - 1); x[:n] *= np.linspace(0, 1, n)[sh]; x[-m:] *= (np.linspace(1, 0, m) ** 1.5)[sh]; return x
def lvl(x, d, w=.4): m = x if x.ndim == 1 else x.mean(1); n = min(int(w * SR), len(m)); return x * db(d) / (np.sqrt(np.convolve(m * m, np.ones(n) / n, "same").max()) + 1e-12)
def rise(x): e = np.sqrt(np.convolve(x * x, np.ones(132) / 132, "same")); g = e - np.concatenate([np.zeros(176), e])[:len(e)]; return int(np.argmax(g)) / SR
def speed(x, r): n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x)
def cut(i, a=0., n=None, lo=70, hi=15000, r=1.): x = rd(i)[int(a * SR):int((a + n) * SR) if n else None]; x = lp(hp(x, lo), hi) if hi < 15000 else hp(x, lo); return speed(x, r) if r != 1 else x
def fx(t, x, d, pan=0., hit=False, room=.25, a=.004, b=.08, far=0.):  # hit: its front falls on t
    x = fade(x, a, b); x = lvl(x, d, .12 if len(x) < SR else .4); t0 = t - rise(x) if hit else t; y = st(x, pan); lay("fx", t0, y)
    if room: lay("fx", t0, wet(x, VAULT, room))
    if far: lay("fx", t0, wet(x, VALLEY, far))

# ==== THE VOICES
HAVE = [k for k in LN if os.path.exists(VO + k + ".wav")]; LV = dict(N=-20., B=-20.5, L=-20.5, M=-21., X=-19.5, W=-24.)
UP = dict(L20=1.5, L21=3.5, L01=1., L03=.5, L26=1., L25=.5, L29=0., L30=.5)
for k in HAVE:
    l = LN[k]; x = rd(VO + k + ".wav"); x = np.concatenate([x[:int(3.212 * SR)], np.zeros_like(x[int(3.212 * SR):int(3.272 * SR)]), x[int(3.272 * SR):]]) if k == "L15" else x; x = hp(x, 75);  # L15: the take says "k-quieter", its first k (3.21-3.27 s) is taken out
    vs = np.concatenate([x[int((a - l["at"]) * SR):int((b - l["at"]) * SR)] for a, b in l["voiced"]]) if l["voiced"] else x
    P = np.abs(np.fft.rfft(vs)) ** 2; f = np.fft.rfftfreq(len(vs), 1 / SR); air = 10 * np.log10(P[(f > 2500) & (f < 8000)].sum() / P[(f > 200) & (f < 2500)].sum()); up = float(np.clip(-15 - air, 0, 7))   # a dull take gets the treble the others have
    if up > .5: x = x + (db(up) - 1) * bp(x, 2500, 9000, 1); vs = np.concatenate([x[int((a - l["at"]) * SR):int((b - l["at"]) * SR)] for a, b in l["voiced"]])
    x = x * db(LV[l["who"]] + UP.get(k, 0)) / np.sqrt((vs ** 2).mean()); pk = db(-6); x = np.where(np.abs(x) > pk, np.sign(x) * (pk + (1 - pk) * np.tanh((np.abs(x) - pk) / (1 - pk))), x)
    if l["who"] == "W":                                             # far down the river: thin, with the valley around it, from the LEFT
        y = lp(hp(x, 220), 4200); lay("vo", l["at"], st(y, -.3)); lay("wet", l["at"], wet(y, VALLEY, .5)); lay("wet", l["at"] + .31, st(y * .22, .35))
    elif l["who"] == "X": lay("vo", l["at"], x)                      # HER: close, dry, no echo at all
    elif l["who"] == "N": lay("vo", l["at"], x)
    else:
        lay("vo", l["at"], st(x, {"B": .12, "L": -.08, "M": .06}[l["who"]] if k not in ("L30",) else 0)); after = LN[k]["at"] >= STOP and LN[k]["at"] < FLOW
        lay("wet", l["at"], wet(x, VAULT, .07 if after else .13))
        if k == "L21": lay("wet", l["at"], wet(x, VALLEY, .16))
    RMS[k] = round(up, 1)

# ==== THE WATER. A wall in 1 to 12; it steps back where she is (13 to 16); it comes back and grows from 19 to the one frame where all of it stops
walk = [(0, 0), (S(4), -.5), (S(6), -1), (S(8), .5), (E(8), .5), (S(10), -2), (S(13), -2), (S(14), -4), (S(15), -7), (S(16), -9), (Q["nothing16"], -15), (S(17), -17), (S(18), -16), (S(19), -13), (S(20), -3), (S(21), 3.5), (STOP - .004, 6), (STOP, None), (FLOW, None), (FLOW + .25, -14), (END - .3, -7), (END, -6)]
g = curve(walk)[:, None]; W = STEMS["water"]
W += (bed(436576, 0, 9.9, 90, 9000) * .6 + bed(801042, 2, 60, 45, 1500) * .55 + bed(572463, 5, 65, 150, 11000) * .35) * db(-27) * g
rain = [(0, 0), (S(13), -1), (S(16), -4), (S(17), -7), (S(18), -8), (S(20), -2), (STOP - .004, 1), (STOP, None), (FLOW, None), (FLOW + .3, -12), (END, -7)]
W += bed(467173, 8, 68, 300, 13000) * db(-34) * curve(rain)[:, None]

# ==== MAMA CRYING: loud and breathless above them, then farther to the left and thinner; nothing at nothing16
c = rd(171946); reel = np.concatenate([c[int(a * SR):int(b * SR)] for a, b in ((9.0, 11.0), (11.0, 13.2), (13.3, 16.4), (16.5, 18.4), (19.4, 25.2), (25.3, 29.2), (29.4, 31.2))]); reel = hp(reel, 160)
def weep(t, a, n, d, near, pan):                                    # near 1 = on the bridge above, 0 = far away
    x = fade(reel[int(a * SR):int((a + n) * SR)], .04, .25); x = lp(x, 1500 + 6500 * near ** 1.5); x = lvl(x, d); lay("cry", t, st(x * (.35 + .65 * near), pan)); lay("cry", t, wet(x, VALLEY, .5 - .3 * near)); lay("cry", t, wet(x, VAULT, .18 * near))
weep(.02, .0, 2.4, -24, .9, .1); weep(S(4, .1), 2.2, 2.6, -31, .6, 0); weep(S(6), 5.0, 2.4, -29, .8, .1)
weep(Q["turn8"] - .1, 7.3, 4.2, -22, 1., .05); weep(S(9, .05), 11.8, 3.4, -25, .9, 0); weep(S(10, .1), 15.0, 3.2, -28, .85, 0); weep(S(11), 1.9, 4.3, -30, .8, 0); weep(Q["up12"], 5.6, 3.0, -25, .85, -.1)
weep(S(13), 9.0, 2.6, -28, .55, -.3); weep(S(14), 12.2, 3.0, -32, .38, -.45); weep(S(14, 3.4), 15.6, 2.8, -35, .28, -.55); weep(S(15, .3), 3.0, 4.2, -38, .18, -.65); weep(S(16, .1), 8.0, 2.3, -41, .1, -.75)
h = rd("hum-woman-01"); h = fade(hp(h[int(3.32 * SR):int(4.74 * SR)], 140), .08, .3); lay("cry", LN["L08"]["voEnd"] - .02, st(lvl(h, -25), .05)); lay("cry", LN["L08"]["voEnd"] - .02, wet(lvl(h, -25), VAULT, .4))   # two notes of the lullaby, inside the crying: B, G

# ==== THE MUSIC
hc.INST = {"vc": ("Strings/Cello Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "vct": ("Strings/Cello Section/trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "cb": ("Strings/Solo Contrabass/SusVib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12),
           "va": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0)}
bank = hc.Bank("out/instruments/vsco"); ROWS = []
def seg(name, a, z, d, notes, damp=.05, pres=0., hi=None, room=0.):  # notes: (inst, note, from, to, g, swell, extra)
    z = min(z, END); cu = hc.Cue(bank, z - a)
    for inst, n, u, v, g, sw, ex in notes: cu.note(inst, n, max(0, u - a), min(v, z) - max(u, a), g=g, swell=sw, **{"att": .25, "rel": .2, "loud": True, **ex})
    x = cu.done(True)[:int((z - a) * SR)]; k = min(len(x), int(damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
    if pres: x = x + pres * bp(x, 350, 2800, 1)
    if hi: x = lp(x, hi)
    x = lvl(x, d); lay("music", a, x); ROWS.append((name, round(a, 2), round(z, 2), d))
    if room: lay("music", a, wet(x, VALLEY, room))
def pale(name, a, z, d, near, damp=.25):                            # the pale thing: one cello note, D, nearer and nearer
    seg("pale " + name, a, z, d, [("vc", "D3", a, z, .7, (.25, 1.2), dict(att=.5, rel=.2)), ("vc", "D2", a, z, .5 * near, (.3, 1.2), dict(att=.5, rel=.2)), ("cb", "D2", a, z, .3 * near, (.3, 1.2), dict(att=.4, rel=.2))], damp, 1.2 * near + .4, 900 + 5000 * near ** 2, .45 * (1 - near))
L = LN; ve = lambda k: L[k]["voEnd"]
seg("3 drowned me", L["L03"]["words"][-1][1] - .05, S(4, .6), -22, [("cb", "D2", 0, S(4, .6), .9, (1.3, .3), dict(att=.01, rel=.5)), ("vc", "D#2", 0, S(4, .6), .6, (1.2, .2), dict(att=.01, rel=.5))], .6, 1.4)
pale("4", S(4, .1), Q["none4"], -31, .1)
seg("5-6 she is right up there", S(5, .1), S(7), -29, [("cb", "D2", S(5, .1), S(7), .7, (.4, 1.2), {}), ("vc", "A2", S(5, .6), S(7), .45, (.3, 1.1), dict(pan=-.25)), ("vc", "G#2", S(6), S(7), .5, (.1, 1.3), dict(att=.8, pan=.25))], .05, 1.3)
seg("7 I'll hide you", S(7), E(7, .1), -28, [("cb", "C2", S(7), E(7, .1), .7, (.6, .9), {}), ("vc", "G2", S(7), E(7, .1), .45, (.5, 1), dict(pan=-.2)), ("vc", "G#2", S(7, 1.3), E(7, .1), .4, (.1, 1.2), dict(pan=.2))], .3, 1.2)
seg("10 the hand comes down", S(10), S(11), -27, [("vct", "D3", S(10), S(11), .5, (.2, 1.2), dict(pan=.2)), ("cb", "D2", S(10), S(11), .6, (.4, 1.1), {}), ("va", "D#4", Q["palm10"][0], S(11), .3, (.1, 1.2), dict(att=.6, pan=-.3))], .04, 1.)
seg("11 he wants to take it", S(11), Q["catch11"], -24, [("vct", "D#3", S(11), Q["catch11"], .55, (.4, 1.4), dict(pan=.2)), ("cb", "D#2", S(11), Q["catch11"], .6, (.5, 1.3), {}), ("va", "E4", S(11), Q["catch11"], .35, (.3, 1.4), dict(glide=1, pan=-.3))], .012, 1.1)
seg("12 it lets go", S(12), E(12, .1), -29, [("cb", "G2", S(12), E(12, .1), .6, (.7, .6), {}), ("vc", "D3", S(12), E(12, .1), .45, (.6, .7), dict(pan=-.2)), ("va", "A#3", Q["up12"], E(12, .1), .35, (.3, .8), dict(pan=.2))], .5, .9)
pale("14 far", FR(14, "A") + .1, FR(14, "B"), -30, .15, .1); pale("14 nearer", FR(14, "B"), FR(14, "C"), -26, .4, .06); pale("14 closer", FR(14, "C"), E(14), -21.5, .7, .3)
seg("15 pressed harder", S(15, .1), S(16), -27, [("cb", "D2", S(15, .1), S(16), .7, (.3, 1.2), {}), ("vc", "D#2", S(15, .6), S(16), .5, (.2, 1.3), dict(pan=.2)), ("va", "A3", FR(15, "B"), S(16), .35, (.1, 1.3), dict(glide=1, att=.6, pan=-.2))], .05, 1.4)
pale("16 behind them", S(16), Q["nothing16"], -19.5, 1., .02)         # it stops with the crying: then nothing
G = {}
for f in glob.glob("out/instruments/guitar/**/samples/*.flac", recursive=True):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
    a = a[max(0, int(np.argmax(np.abs(a) > .06 * np.abs(a).max())) - int(.002 * SR)):]; G[midi(os.path.basename(f)[:-5])] = a / np.abs(a).max()
def pluck(m, dur, g):
    k0 = min(G, key=lambda z: abs(z - m)); a = G[k0]; r = 2 ** ((m - k0) / 12); n = min(int(dur * SR), int((len(a) - 2) / r)); y = np.interp(np.arange(n) * r, np.arange(len(a)), a) * g; z = min(n, int(.12 * SR)); y[-z:] *= np.linspace(1, 0, z); return y
def guitar(name, t0, q, notes, d, z, room=.18):                     # notes: (beat, note, beats, strength)
    x = np.zeros(int((z - t0) * SR))
    for b, n, k, g in notes: y = pluck(midi(n) if isinstance(n, str) else n, max(.5, k * q * 1.5), g); i = int(b * q * SR); x[i:i + len(y)] += y[:max(0, len(x) - i)]
    x = fade(x, .001, .4); x = lvl(x, d); lay("music", t0, st(x, -.08)); lay("music", t0, wet(x, VAULT, room)); ROWS.append((name, round(t0, 2), round(z, 2), d))
LULL = [(0, "B4", 1, 1.), (0, "E3", 3, .5), (1, "G4", 2, .8), (1.5, "B3", 1, .3), (3, "A4", 1, .9), (3, "D3", 3, .5), (4, "F#4", 1.5, .75), (4.5, "A3", 1, .3), (6, "B4", 1, .95), (6, "C3", 3, .5), (7, "D5", 1, 1.), (8, "C5", 1, .85), (9, "B4", 2, .9), (9, "G3", 2, .45), (10, "D3", 2, .35), (11, "F#4", 3, .7)]
guitar("18 the lullaby", S(18, .02), (S(19, .5) - S(18)) / 12.4, LULL, -23, S(19, 1.1))
seg("19 a question under it", S(19, .9), S(20), -31, [("vc", "E2", S(19, .9), S(20), .6, (.3, 1), dict(att=.6)), ("va", "F#3", S(19, 1.4), S(20), .4, (.2, 1.1), dict(att=.6, pan=-.2))], .05, 1.)
z = STOP - .002; seg("20-21 come back", S(20), z, -19, [("cb", "E2", S(20), z, .7, (.4, 1.3), {}), ("vct", "B2", S(20), z, .6, (.3, 1.4), dict(pan=-.2)), ("vct", "C3", S(20, 1.0), z, .5, (.2, 1.4), dict(pan=.2)), ("va", "G4", S(20), z, .35, (.2, 1.4), dict(glide=2, pan=.3)), ("va", "F#4", S(21) - .4, z, .35, (.3, 1.5), dict(glide=3, pan=-.3))], .003, 1.)   # rises, and is cut with the river
cl = Q["close25"]                                                     # 25: the lullaby again, two notes, and the second one is wrong
guitar("25 the wrong note", cl[2], cl[3] - cl[2], [(0, "B4", 1, .8), (1, midi("F#4") - .45, 2, 1.)], -25, cl[3] + 1.5, .3)
a, z = S(26, .3), S(27, .5); seg("26 the first warm sound", a, z, -28, [("vc", "G2", a, z, .5, (.4, 1), dict(att=.7, pan=.1)), ("vc", "D3", a, z, .45, (.4, 1), dict(att=.7, pan=-.2)), ("va", "B3", a + .5, z, .4, (.3, 1), dict(att=.6, pan=-.35)), ("va", "G3", S(26, 2.4), z, .4, (.2, 1.1), dict(att=.5, pan=-.4))], .7, .6, 3500, .25)

# ==== THE THINGS IN THE PICTURES
sq = lambda k: cut(f"flesh-squelch-0{k}"); tow = [cut(74488, a, .6, 60) for a in (1.7, 5.4, 7.6, 10.5, 13.4, 15.7)]
for i, t in enumerate(Q["step1"]): fx(t, cut(f"floorboards-0{i + 1}", 0, 1.2, 60), -24 + i, .1, True); fx(t, cut("golem-attic-thud", 0, None, 45), -22, .1, True)     # Mama walks on the planks above
fx(Q["off2"], cut("cloth-wring-01", .4, .6, 200), -33, -.2); fx(Q["shrug3"] + .5, cut("water-plop-01"), -27, .2, True)
for i, t in enumerate(Q["breath4"]): fx(t, cut("breath-scared-01", 0, 1.1, 200), -30 - i, (-.3, .3)[i], a=.05, b=.3)
fx(Q["push4"], cut("cloth-wring-01", 1.2, .7, 200), -29, .1); fx(Q["push4"] + .2, cut("steps-mud-01", .1, .6), -28, .1, True)
fx(Q["wrist5"], tow[1], -22, 0, True); fx(Q["wrist5"] + .02, cut("hand-pat-02"), -22, 0, True); fx(Q["wrist5"] + .15, cut("s2-scared", 0, .8, 200), -27, .1, a=.02)
for i in range(3): fx(Q["crawl5"] + .28 * i, cut("steps-mud-02", .1 + .9 * i, .5), -28 + i, -.1, True)
fx(Q["creak6"], cut("floorboards-01", 0, 2.4, 60, r=.86), -23, .15); fx(Q["open6"], cut("cloth-wring-01", 2.2, .5, 200), -31, -.1); fx(Q["shut6"], cut("hand-pat-01"), -26, 0, True)
fx(Q["hit7"], cut("wood-voice-02"), -23, .2, True); fx(Q["hit7"] + .12, cut("steps-mud-01", 1.2, .6), -27, .1, True); fx(Q["pat7"], tow[3], -26, .1, True)
fx(S(9, .1), cut("breath-scared-02", .3, 1.6, 200), -31, -.2, a=.1, b=.4)
for i, t in enumerate(Q["down10"]): fx(t, cut("leather-rub-01", .3 + 1.5 * i, .95, 120, r=.85), -27, .05, a=.08, b=.3)   # the first hand between the planks
fx(Q["down10"][0] - .05, cut("floorboards-02", 0, 1.4, 60), -27, .1); fx(Q["palm10"][0], cut("cloth-wring-01", 3, .7, 200), -31, 0, a=.05)
fx(Q["lift11"], cut("cloth-wring-01", 4.1, .6, 200), -29, -.2); fx(Q["catch11"], tow[0], -20, -.1, True); fx(Q["catch11"], cut("hand-pat-01"), -19, -.1, True); fx(Q["catch11"] + .1, cut("gasp-03", 0, .5, 200), -25, .1)
fx(Q["shut12"], sq(1), -29, 0, True); fx(Q["up12"], cut("leather-rub-01", 2, .8, 120), -28, .05, a=.03); fx(Q["drop12"], cut("cloth-wring-01", .2, .5, 200), -30, 0); fx(Q["land12"], tow[2], -20, -.05, True); fx(Q["land12"], cut("splash-small-02"), -26, -.05, True)
for i, t in enumerate((S(12, 3.0), S(12, 3.7), S(13, .6), S(13, 1.5))): fx(t, cut("golem-attic-thud", 0, None, 45), -27 - 2.5 * i, -.2 - .15 * i, True, .3); fx(t, cut("floorboards-02", 0, .8, 60), -31 - 2.5 * i, -.2 - .15 * i, True)   # she walks away, to the left
for i, t in enumerate(Q["muffle15"]): fx(t, cut("breath-panic-01", .4 + 1.3 * i, .6, 150, 1100), -24, .1, a=.03, b=.15)          # Mateo behind her hand: breath only
fx(Q["press15"], cut("hand-pat-02"), -23, 0, True); fx(Q["press15"], cut("cloth-wring-01", 5, .5, 200), -27)
a, z = Q["rise16"]; fx(a, cut("drain-gurgle-01", .5, z - a, 60, 1600), -31, .3, a=.8, b=.3); fx(a + .3, cut("stream-02", 1, z - a, 300, r=1.5), -33, .3, a=.9, b=.12)  # her two streams, close behind them
fx(S(17) + .75, cut("water-plop-01"), -27, .3, True)  # "Then nothing" stays empty; the river closes over her when the picture shows it
for i in range(3): fx(Q["out17"] + .45 * i, cut("steps-mud-02", 1 + 1.1 * i, .55), -29, -.2 + .1 * i, True)
fx(Q["take17"], tow[4], -25, 0, True); fx(Q["slide19"], cut("cloth-wring-01", 2.8, .9, 200), -30, 0, a=.05)
fx(Q["leap20"], cut("splash-small-01"), -20, -.1, True); fx(Q["leap20"] + .25, cut("run-wet-grass-01", 0, 1.1), -25, -.15); fx(Q["ears20"], cut("hand-pat-03"), -25, .3, True)
for i, t in enumerate(Q["steps21"]): fx(t, cut("splash-small-02", r=.8), -19, -.15, True); fx(t, cut("steps-mud-01", .1 + i, .5), -20, -.15, True)
# from here nothing moves but her: drops, breath, wet skin
D = cut("water-plop-01"); drop = lambda t, d, pan, r=1.: fx(t, speed(D, r), d, pan, True, .5)
drop(STOP + 1.05, -30, .35, .92); drop(FR(21, "C") + 1.45, -33, -.4, 1.05)
fx(FR(21, "B") + .1, cut("stream-02", 4, 2.9, 500, 7000, 1.35), -40, .15, room=.1, a=.4, b=.5)                                          # the streams on her face, thin and close
fx(FR(21, "C") + 1.3, cut("swallow-01", .2, .8, 120, 3500), -31, .1, room=.1, a=.02, b=.15)                                              # she swallows her own crying
for i, t in enumerate(Q["down22"]): fx(t, cut("leather-rub-01", .3 + 1.5 * i, .95, 120, r=.7), -29, .05, room=.12, a=.1, b=.35)
fx(Q["palm22"][0], cut("cloth-wring-01", 3, .7, 150, r=.8), -33, 0, room=.1, a=.06, b=.3); drop(Q["hold22"] - .1, -29, .1, 1.1); drop(FR(22, "C") + 2.2, -31, .15, .97)
fx(Q["wrist23"], cut("breath-scared-02", 2.2, .9, 200), -31, .1, room=.1, a=.05, b=.3); fx(Q["hide23"], cut("cloth-wring-01", 1.2, .6, 200), -30, .1); fx(ve("L25") + .05, cut("stream-02", 6, .7, 500, 7000, 1.35), -39, .2, room=.05, a=.15, b=.2)
fx(Q["pull24"], tow[5], -25, 0, True); fx(Q["pull24"] + .05, cut("cloth-wring-01", 4.3, .6, 200), -28); fx(Q["lay25"], sq(2), -27, 0, True, .1)
for i, t in enumerate(cl): fx(t - .1, cut("leather-rub-01", .5 + .9 * i, .4, 150, r=.8), -27.5, (-.15, -.05, .05, .15)[i], room=.08, a=.04, b=.18); fx(t, sq(1 + i % 2), -30, (-.15, -.05, .05, .15)[i], True, .08)
fx(FR(25, "A") + 1.4, cut("breath-scared-01", 0, 1.3, 200), -33, -.2, room=.08, a=.1, b=.4)
fx(Q["turn26"], cut("cloth-wring-01", .4, .5, 200), -31, .1)
fx(Q["breath27"], cut("breath-scared-02", .3, 1.3, 180), -29, .05, room=.06, a=.12, b=.45); fx(Q["finger27"], cut("cloth-wring-01", 1.2, .5, 200), -32, .05)
drop(FLOW - .62, -23, .05, .95)
for i, t in enumerate((.7, 1.65, 3.1, 5.3, 6.4, 13.4, 20.9, 24.1, 31.7, 47.1, 57.0, 62.9, 66.2, 68.2, 71.4)): drop(t, -28 - (i % 3), (-.4, .3, .1, -.2)[i % 4], (.9, 1.08, 1., .95)[i % 4])   # the boy never stops dripping

# ==== TOGETHER: every line gets the room it needs in 700 to 5000 Hz; nothing else is pushed down
i0 = int(STOP * SR); STEMS["music"][i0:i0 + int(.5 * SR)] *= 0; STEMS["cry"][i0:] *= 0; STEMS["wet"][i0 - 40:i0 + int(.08 * SR)] *= 0      # the one frame: no tail of anything
for k in ("fx",): STEMS[k][i0:i0 + int(.7 * SR)] *= np.clip((T[i0:i0 + int(.7 * SR)] - STOP - .55) / .1, 0, 1)[:, None]
rest = STEMS["water"] + STEMS["cry"] + STEMS["music"] + STEMS["fx"]; vo = STEMS["vo"]; mid = lambda x: bp(x.mean(1), 900, 4000)
rest = rest * 1.; low, m, hi = lp(rest, 700, 2), None, None; hi = hp(rest, 5000, 2); m = rest - low - hi; vm = mid(vo); need = {}
r = lambda x, k: np.sqrt(np.mean(np.concatenate([x[int(a * SR):int(b * SR)] for a, b in LN[k]["voiced"]]) ** 2) + 1e-14)
rm = mid(rest)
for k in HAVE: need[k] = float(np.clip(9.5 - 20 * np.log10(r(vm, k) / r(rm, k)), 0, 15))
def duck(part):
    g = np.zeros(N)
    for k in HAVE:
        for a, b in LN[k]["voiced"]: g = np.maximum(g, need[k] * part * np.clip(np.minimum((T - a + .09) / .08, (b + .14 - T) / .13), 0, 1))
    return db(-g)[:, None]
rest = low * duck(.45) + m * duck(1.) + hi * duck(.6)
night = lp(np.random.RandomState(7).randn(N, 2), 1100) * db(-64)
pre = vo + STEMS["wet"] + rest + night; pre = hp(pre, 34)
def wav(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", p], input=x.astype(np.float32).tobytes(), check=True)
def loud(p): e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; e = e[e.rindex("Summary:"):]; return float(re.search(r"I:\s+(-?[\d.]+) LUFS", e)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", e)[1])
TMP = "out/legend-llr/pre.wav"; wav(TMP, pre); g = -14 - loud(TMP)[0]
for _ in range(5):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TMP, "-af", f"volume={g:.2f}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100", "-c:a", "pcm_s16le", OUT], check=True); I, TP = loud(OUT)
    if abs(I + 14) < .12: break
    g += -14 - I
mx = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", OUT, "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2); R = lambda x, a, b: round(float(20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-7)))
print(f"{OUT} {len(mx) / SR:.2f}s of {END} | {I} LUFS, peak {TP} | gain {g:.1f}"); rm = mid(rest)
print("voice over the rest, 0.9-4 kHz (dB):", " ".join(f"{k}:{20 * np.log10(r(vm, k) / r(rm, k)):.0f}" for k in HAVE)); print("treble given:", {k: v for k, v in RMS.items() if v > .5})
print("shot  mix | water cry music fx"); print("  ".join(f"{s['shot']}:{R(mx, s['t0'], s['t1'])}|" + ",".join(str(round(R(STEMS[k], s["t0"], s["t1"]) + g)) for k in ("water", "cry", "music", "fx")) for s in TJ["shots"]))
print("the stop:", R(mx, STOP - .1, STOP - .003), "->", R(mx, STOP + .005, STOP + .15), "| silent stretch 21C", R(mx, FR(21, "C") + 1.2, S(22)), "| after the last word", R(mx, ve("L30") + .2, FLOW - .7), "| last 0.5 s", R(mx, END - .5, END))
if "-s" in sys.argv: [wav(f"out/legend-llr/stem-{k}.wav", v * db(g)) for k, v in STEMS.items()]
