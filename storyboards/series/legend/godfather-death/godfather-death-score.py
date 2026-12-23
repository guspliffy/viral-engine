#!/usr/bin/env python3
# Godfather Death: THE SCORE (23 Dec 2026). Notes played with recorded instruments, no synth, no hum. All CC0: VSCO 2 CE (github.com/sgossner/VSCO-2-CE), VCSL (github.com/sgossner/VCSL).
#   python3 storyboards/series/legend/godfather-death/godfather-death-score.py [out/gd/vsco] [out/legend-godfather-death/score]   -> cello, strings, plucks, cave, drums .wav (48 kHz stereo, the board's 1x clock)
# Instruments (sparse checkouts in <folder>/VSCO-2-CE and <folder>/VCSL): Strings, VSCO 1 Percussion/drums/bass, Percussion/Timpani | Pipe Organ, Wine Glasses, Folk Harp, Psaltery.
# TUNE = "Schlaf, Kindlein, schlaf" (traditional, words in Des Knaben Wunderhorn 1808; notes as on en.wikipedia.org "Schlaf, Kindlein, schlaf", F major 2/4), here in D: Death's love for his godson.
# It is always beautiful; what stands beside it makes it wrong. It never gets its last note: cut before it in 20, 22 and 31.
# WHEN: every moment comes from the table CUE at the top of godfather-death-mix.mjs (one table for both scripts), so a new timing.json moves the notes.
import json, os, re, sys, warnings
warnings.filterwarnings("ignore")
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); BASE = sys.argv[1] if len(sys.argv) > 1 else "out/gd/vsco"; OUT = sys.argv[2] if len(sys.argv) > 2 else "out/legend-godfather-death/score"; os.makedirs(OUT, exist_ok=True)
SR = 48000; TJ = json.load(open(HERE + "/timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]
def when(q):
    m = re.match(r"^(L\d\d)\.(\w+)(?:#(\d))?(\$)?([+-][\d.]+)?$", q)
    if m: w = [v for v in TJ["lines"][m[1]]["words"] if v[0].lower().startswith(m[2].lower())][int(m[3] or 0)]; return w[2 if m[4] else 1] + float(m[5] or 0)
    m = re.match(r"^(\d+)([A-C])?(\$)?([+-][\d.]+)?$", q); s = SH[int(m[1])]; a, b = s["t0"], s["t1"]
    if m[2]: a, b = next((f[1], f[2]) for f in s["framings"] if f[0] == m[2])
    return (b if m[3] else a) + float(m[4] or 0)
CUE = json.loads(re.search(r"/\*CUES\*/(.*?)/\*END\*/", open(HERE + "/godfather-death-mix.mjs").read(), re.S)[1]); C = {k: when(v) if isinstance(v, str) else v for k, v in CUE.items() if k[0] != "_"}
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
VE = lambda i, s=0.0: TJ["lines"][i]["voEnd"] + s
PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def midi(n): m = re.match(r"([A-G])([#b]?)(\d)$", n); return PC[m[1]] + {"#": 1, "b": -1, "": 0}[m[2]] + 12 * (int(m[3]) + 1)
V, L_ = f"{BASE}/VSCO-2-CE", f"{BASE}/VCSL"; ST = V + "/Strings/"
INST = {  # folder, name pattern -> note, tag; quiet / loud tag; semitones the file names are off (checked by measured pitch)
  "solo": (ST + "Solo Contrabass/SusVib", r"_([A-G]#?\d)_(v1|v3)_rr1", "v1", "v3", 12), "vc": (ST + "Cello Section/susvib", r"_([A-G]#?\d)_(v1|v3)_1", "v1", "v3", 12),
  "vct": (ST + "Cello Section/trem", r"_([A-G]#?\d)_(v1|v2)_", "v1", "v2", 12), "cbt": (ST + "Solo Contrabass/Trem", r"_([A-G]#?\d)_(v1|v2)_", "v1", "v2", 12),
  "vlt": (ST + "Violin Section/Trem", r"_([A-G]#?\d)_(v1|v2)", "v1", "v2", 12), "fid": (ST + "Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)\.", "p", "f", 0),
  "cbz": (ST + "Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v1|v3)_rr1", "v1", "v3", 12), "vcz": (ST + "Cello Section/pizzT", r"_([A-G]#?\d)_(v1|v2)_RR1", "v1", "v2", 12),
  "vcs": (ST + "Cello Section/spic", r"_([A-G]#?\d)_(v1|v2)_RR1", "v1", "v2", 12), "vlz": (ST + "Violin Section/Pizz", r"_([A-G]#?\d)_(v1|v2)_rr1", "v1", "v2", 12),
  "psp": (L_ + "/Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck", r"_([A-G]#?\d)_()", "", "", 12), "harp": (L_ + "/Chordophones/Composite Chordophones/Folk Harp", r"Normal_([A-G]#?\d)_(v\d)", "v2", "v3", 12),
  "org": (L_ + "/Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet", r"Quiet_([A-G]#?\d)()", "", "", 12), "ped": (L_ + "/Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet Pedal", r"Quiet_([A-G]#?\d)()", "", "", 12),
  "gls": (L_ + "/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow", r"_([A-G]#?\d)_()", "", "", 12)}
RING = {"cbz", "vcz", "vlz", "psp", "harp", "vcs"}   # plucked: ring out, never looped
BANK, CACHE = {}, {}
for k, (d, pat, q, l, o) in INST.items():
    for f in sorted(os.listdir(d)):
        m = re.search(pat, f)
        if m: BANK.setdefault(k, []).append((midi(m[1]) + o, m[2], f"{d}/{f}"))
def load(p, ring=False):
    if p in CACHE: return CACHE[p]
    r, a = wavfile.read(p); a = a.astype(np.float64) / (2147483648 if a.dtype == np.int32 else 32768 if a.dtype == np.int16 else 1)
    if a.ndim == 1: a = np.stack([a, a], 1)
    e = np.abs(a).max(1); on = int(np.argmax(e > 0.05 * e.max())); a = a[max(0, on - int(.006 * r)):]
    a = a / (np.abs(a).max() + 1e-9) * 0.5 if ring or len(a) < r * 1.7 else a / (np.sqrt((a[int(.3*r):int(1.6*r)] ** 2).mean()) + 1e-9) * 0.08
    CACHE[p] = (r, a); return CACHE[p]
N = int((END + 3) * SR); BUS = {b: np.zeros((N, 2)) for b in ("cello", "strings", "plucks", "cave", "drums")}
def put(bus, x, t, g, pan=0.0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: BUS[bus][i:i+n] += x[:n] * g * np.array([min(1, 1 - pan), min(1, 1 + pan)])
def tone(inst, note, dur, loud=False, att=.05, rel=.18, cents=0.0, glide=None, start=0.0, swell=None):
    m = midi(note) if isinstance(note, str) else note; _, _, q, l, _ = INST[inst]; tag = l if loud else q
    c = [b for b in BANK[inst] if b[1] == tag] or BANK[inst]; b = min(c, key=lambda z: abs(z[0] - m)); ring = inst in RING; r, a = load(b[2], ring)
    n = int(dur * SR); st = np.full(n, 2 ** ((m - b[0] + cents / 100) / 12) * r / SR)
    if glide: st *= 2 ** (np.interp(np.arange(n) / SR, *glide) / 12)
    pos = np.cumsum(st) + start * r; L = len(a) - 2
    if ring:
        k = int(np.searchsorted(pos, L)); n = min(n, k); pos = pos[:n]
    else:
        lo, hi = int(.9 * r), max(int(1.8 * r), L - int(.9 * r))
        if pos[-1] > hi: span = hi - lo; over = pos > hi; z = (pos[over] - hi) % (2 * span); pos[over] = np.where(z < span, hi - z, lo + z - span)
    i = np.clip(pos.astype(int), 0, L); fr = (pos - i)[:, None]; x = a[i] * (1 - fr) + a[i + 1] * fr
    env = np.minimum(1, np.arange(n) / max(1, att * SR)) * np.minimum(1, (n - np.arange(n)) / max(1, rel * SR)); env = np.sin(env * np.pi / 2) ** 1.5
    if swell: env = env * np.interp(np.arange(n) / SR, *swell)
    return x * env[:, None]
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
# ---- the tune as printed, F major 2/4: (eighths, note), one row = two bars
TUNE = [(2,"A4"),(1,"G4"),(1,"G4"), (3,"F4"),(1,"C4"),                      # Schlaf, Kindlein, schlaf! Der
        (1,"A4"),(1,"A4"),(1,"G4"),(1,"G4"), (3,"F4"),(1,"C4"),             # Vater huet' die Schaf, die
        (1,"Bb4"),(1,"Bb4"),(1,"G4"),(1,"G4"), (1,"C5"),(1,"C5"),(1,"A4"),(1,"A4"),
        (1,"Bb4"),(1,"Bb4"),(1,"G4"),(1,"G4"), (1,"C5"),(1,"C5"),(2,"A4"),
        (2,"Bb4"),(1,"G4"),(1,"G4"), (4,"F4")]
LAST = [(2,"Bb4"),(1,"G4"),(1,"G4")]                                          # the last line without its last note
at = lambda notes: list(np.cumsum([0] + [n[0] for n in notes]))
D3 = -15; D4 = -3; D5 = 9; D2 = -27                                            # F4 -> D3: the warm middle of a cello
seed = [11]
def rnd(): seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647
def cello(notes, tm, up=D3, g=1.0, pan=0.0, cents=0.0, until=1e9, loud=False, shade=None, dip=.0, warm=.34, slide=.35, last_rel=.3, first=.045):
    """one bow: tm(eighth) -> second. Long notes swell and fall, repeated notes get a new bow, a small slide into the long ones. until = the bow is taken off dead."""
    p = 0.0
    for k, (ln, nt) in enumerate(notes):
        t, e = tm(p), tm(p + ln); p += ln
        if t >= until - .02: break
        m = midi(nt) + up; same = k > 0 and notes[k-1][1] == nt; end = k == len(notes) - 1
        cut = e > until - .001; d = (until - t) if cut else (e - t) + (.09 if not end else .25)
        gl = ([0, .07, .13], [(midi(notes[k-1][1]) - midi(nt)) * slide, (midi(notes[k-1][1]) - midi(nt)) * slide * .25, 0]) if k and not same else ([0, .08], [-.35, 0])
        sw = ([0, d * .4, d], [.8, 1.12, .72]) if ln >= 2 else ([0, d * .5, d], [.92, 1.0, .82]); c = cents + (rnd() - .5) * 7
        a, r = (.075 if not same else .05) if k else first, (.012 if cut else .12 if not end else last_rel)
        x = tone("solo", m, d, loud, att=a, rel=r, cents=c, glide=gl, start=.10 if not same and k else .03, swell=sw)
        if warm: x = x + warm * lp(tone("vc", m, d, False, att=a + .03, rel=r, cents=-c * .5, glide=gl, start=.15, swell=sw), 1700)
        q = x[int(.1*SR):int(.45*SR)] if len(x) > .5 * SR else x; x = x * (.075 / (np.sqrt((q ** 2).mean()) + 1e-6)) ** .8                       # every note as loud as its neighbours
        put("cello", x, t, g * (1.0 if ln >= 2 else .92), pan)
lin = lambda t0, ei: (lambda q: t0 + q * ei)
warp = lambda xs, ts: (lambda q: float(np.interp(q, xs, ts)) if q <= xs[-1] else ts[-1] + (q - xs[-1]) * (ts[-1] - ts[-2]) / (xs[-1] - xs[-2]))
def held(inst, note, a, b, g, sw=(.3, 1.0), att=.4, rel=.5, pan=0.0, loud=False, gl=None, bus="strings"): put(bus, tone(inst, note, b - a, loud, att, rel, swell=([i * (b - a) / (len(sw) - 1) for i in range(len(sw))], list(sw)), glide=gl), a, g, pan)
def chord(inst, ns, a, b, g, **k):
    for i, q in enumerate(ns): held(inst, q, a, b, g * (.9 if i else 1), pan=(i - (len(ns) - 1) / 2) * .4, **k)
def pl(inst, note, t, g, pan=0.0, d=2.0, loud=False, up=0, rel=.3, cents=0.0): put("plucks", tone(inst, (midi(note) if isinstance(note, str) else note) + up, d, loud, att=.001, rel=rel, cents=cents), t - .006, g, pan)
def drum(f, t, g, d=2.6, rate=1.0):
    r, a = load(f, True); n = int(min(d, len(a) / r / rate - .01) * SR); p = np.arange(n) * r * rate / SR; i = p.astype(int); fr = (p - i)[:, None]; x = a[i] * (1 - fr) + a[np.minimum(i + 1, len(a) - 1)] * fr
    put("drums", x * np.minimum(1, (n - np.arange(n)) / (.4 * SR))[:, None], t - .006, g)
BD = V + "/VSCO 1 Percussion/drums/bass/bdrum_%s.wav"
# ==== 1-3: no tune. A deep hit on frame 0, low strings trembling, one step up with every pull of the bed, dead stop
hit = lambda t, g=1.0, k="fff_1": (drum(BD % k, t, g), [put("strings", tone("vcs", q, .8, True, att=.001, rel=.4), t - .006, .7 * g, p) for q, p in (("D2", -.3), ("Eb2", .3), ("A2", 0))])
hit(0.012, 1.0)
s3, p1, p2, p3 = C["musicStop3"], C["pull1"], C["pull2"], C["pull3"]
chord("vct", ["D2", "Eb2"], -.05, p1, .8, sw=(1.3, .75, .9, 1.0), att=.01, rel=.08, loud=True); held("cbt", "D1", 0, s3, .9, sw=(1, .7, 1.3), att=.02, rel=.012)
held("vlt", "A4", .2, C["heave2"], .22, sw=(.2, 1.0), rel=.05); chord("vlt", ["A4", "Bb4"], C["heave2"], p1, .26, sw=(1.1, .5), att=.02, rel=.05)
hit(C["heave2"], .5, "ff_1")
for (a, b, ns, hi, g) in ((p1, p2, ["F2", "F#2"], ["C5", "Db5"], .85), (p2, p3, ["Ab2", "A2"], ["Eb5", "E5"], .95), (p3, s3, ["B2", "C3", "F#3"], ["F#5", "G5"], 1.0)):
    chord("vct", ns, a, b + .02, g, sw=(1.1, .8, 1.1) if b < s3 else (1.0, .7, .9, 1.7), att=.012, rel=.03 if b < s3 else .012, loud=True)
    chord("vlt", hi, a, b + .02, .3, sw=(.8, .9) if b < s3 else (.6, .7, 1.7), att=.03, rel=.03 if b < s3 else .012, gl=None if b < s3 else ([0, b - a], [0, 1.0]))
# ==== 5B: two notes of the tune, small, plucked high (he has seen the baby)
pl("psp", "F#5", C["box1"], .8, .25, 2.2); pl("harp", "F#6", C["box1"], .25, .25, 1.5); pl("psp", "E5", C["box2"], .75, .25, 2.2); pl("harp", "E6", C["box2"], .22, .25, 1.5)
# ==== 7-8: four bars, slow, one cello, warm (Schlaf, Kindlein, schlaf, der Vater huet' die Schaf), over the dead father
EI = C["cello8th"]; T7 = S(7) + C["celloLead"]
cello(TUNE[:9] + [(3, "F4")], lin(T7, EI), g=1.0, until=E(8, -.03), last_rel=.5)
# 9: half a tone lower, and a second cello a minor second beside it; the bow is taken off when the eye flames go
cello(TUNE[:5] + TUNE[5:8] + [(2, "G4"), (2, "F4")], lin(S(9, .03), EI), up=D3 - 1, g=1.0, pan=-.3, until=C["flamesGone9"]); cello(TUNE[:5] + TUNE[5:8] + [(2, "G4"), (2, "F4")], lin(S(9, .06), EI), up=D3, g=.52, pan=.4, until=C["flamesGone9"], warm=0, cents=-14)
# ==== 10: plucked low strings push the bed, faster and faster, to the bang; three knocks bare; a relief chord that breaks off
a, b, k, t = C["shove"], C["bang"], 0, C["shove"]
while t < b - .06:
    q = ["D2", "D2", "Eb2", "D2", "F2", "Eb2", "F#2", "F2", "G2", "Ab2"][k % 10]; pl("cbz", q, t, .8 + .04 * k, -.2, .7, True); pl("vcz", q, t, .55 + .04 * k, .25, .7, True, up=12); t += max(.11, .25 - .017 * k); k += 1
pl("cbz", "D2", b, 1.1, 0, 1.2, True); drum(BD % "f_1", b, .6)
chord("vc", ["D3", "A3", "D4", "F#4"], C["relief"], C["reliefCut"], .36, sw=(.25, 1.15), att=.22, rel=.02); held("solo", "D2", C["relief"], C["reliefCut"], .4, sw=(.4, 1), att=.2, rel=.02)
# ==== 12: he comes through the wall for her
w0, w1, w2, sn = C["pour"], C["handsDown"], C["frost12"], C["snap"]
hit(w0 + .01, .6, "ff_1"); chord("vlt", ["D4", "Eb4", "G#4"], w0, w1, .62, sw=(.35, .8, 1.5), att=.05, rel=.02, loud=True, gl=([0, w1 - w0], [0, 13]))
chord("vct", ["D2", "Eb2", "A2"], w0, w1, .7, sw=(.6, 1.4), att=.03, rel=.02, loud=True, gl=([0, w1 - w0], [0, 5])); held("cbt", "D1", w0, w1, .9, sw=(.5, 1.3), att=.03, rel=.02, loud=True)
hit(w1, 1.25, "fff_2"); drum(BD % "fff_1", w2 + .22, .8); chord("vct", ["C2", "Db2", "F#2", "G2"], w1, S(13), .85, sw=(1.6, .8, .9), att=.006, rel=.05, loud=True); chord("vlt", ["A5", "Bb5", "E5"], w1, S(13), .5, sw=(1.5, .7, .8), att=.006, rel=.05, loud=True)
held("cbt", "D1", w1, sn, 1.0, sw=(1.2, 1.0, 1.3), att=.01, rel=.01, loud=True)
# 13: pulled like wax, higher and thinner, and it tears
chord("vlt", ["E4", "F4", "B4"], S(13), sn, .6, sw=(.8, 1.0, 1.35), att=.03, rel=.008, loud=True, gl=([0, (sn - S(13)) * .5, sn - S(13)], [0, 5, 17])); chord("vct", ["C2", "Db2", "F#2"], S(13), sn, .7, sw=(.8, 1.3), att=.03, rel=.008, loud=True, gl=([0, sn - S(13)], [0, 9]))
drum(BD % "f_1", sn + .01, .55); held("cbt", "D1", C["fall13"], S(14, .1), .5, sw=(.8, .1), att=.02, rel=.5)
# ==== 14: the tune in one breath, whispered on high harmonics
def flaut(notes, tm, up, g, pan=0.0, air=.5, last=.7):
    p = 0.0
    for k, (ln, nt) in enumerate(notes):
        t, e = tm(p), tm(p + ln); p += ln; d = e - t + (.1 if k < len(notes) - 1 else last); x = tone("fid", midi(nt) + up, d, False, att=.09, rel=.12 if k < len(notes) - 1 else last, start=.35, swell=([0, d / 2, d], [.7, 1, .5]))
        put("cello", hp(lp(x, 2600), 500) + air * hp(x, 4200), t, g, pan)
flaut(TUNE[:4], warp([0, 7], [C["whisper"], C["whisperEnd"]]), D5, .5, .35)
# ==== 15B: the tune crawls, low and slowed, sliding from note to note
T15 = warp([0, 7], [C["crawl"], S(16, -.02)]); p = 0; pr = None
for ln, nt in TUNE[:4]:
    t, e = T15(p), T15(p + ln); p += ln; m = midi(nt) + D2; d = min(e - t + .16, S(16) - t); gl = ([0, .3], [(pr - m) * 1.0 if pr else -.7, 0]); pr = m
    put("cello", tone("solo", m, d, False, att=.09, rel=.16 if e < S(16, -.1) else .012, cents=-12, glide=gl, start=.1, swell=([0, d], [1.1, .85])), t, 1.0, .1); put("strings", hp(tone("vct", m + 13, d, True, att=.12, rel=.16 if e < S(16, -.1) else .012, glide=gl, start=.2), 500), t, .3, .35)
# ==== 16A nothing. 16B hard cut: he rocks the cradle, the cello plays exactly in its rhythm (one rock to and fro = one bar, the notes on its turning points); 17 stops on the question
BAR = C["rockPeriod"]; r0 = C["rock16"]; T16 = S(16, 0) + (SH[16]["framings"][1][1] - S(16)); n0 = int(np.ceil((T16 - r0) / (BAR / 2) - .3))
cello(TUNE, lambda q: max(T16, r0 + n0 * BAR / 2 + q * BAR / 4), up=D3, g=1.0, until=C["stop17"], warm=.4, first=.012)
# ==== 18-20: the tune plucked, almost merry; everything stops dead when he comes out of the wall, before its last note
def merry(t0, ei, until, notes=TUNE, bass=1e9, pizz=1e9, zith=1e9, g=1.0):
    BARS = [("D2", "D3 F#3 A3"), ("D2", "D3 F#3 A3"), ("A1", "E3 G3 C#4"), ("D2", "D3 F#3 A3"), ("G1", "D3 G3 B3"), ("D2", "F#3 A3 D4"), ("A1", "E3 G3 C#4"), ("D2", "F#3 A3 D4"), ("A1", "E3 G3 C#4"), ("D2", "D3 F#3 A3")]; p = 0
    for ln, nt in notes:
        t = t0 + p * ei
        if t < until: 
            if t < zith: pl("psp", midi(nt) + D4 + 12, t, .95 * g, .22, 1.8)
            pl("harp", midi(nt) + D4, t + .004, .62 * g, -.18, 1.6)
            if ln >= 2 and t < zith and t + ei < until: pl("psp", midi(nt) + D4 + 12, t + ei * 1.5, .42 * g, .3, 1.0)
        p += ln
    for k in range(int(p / 2)):
        t = t0 + k * 2 * ei; bs, ch = BARS[(k // 2) % 10]
        if t < min(until, bass): pl("vcz" if k % 2 else "cbz", bs if k % 2 == 0 else "A2" if bs[0] == "D" else "E2", t, .62 * g, -.1, .7, up=0 if k % 2 else 12)
        for j, q in enumerate(ch.split()):
            if t + ei < min(until, pizz): pl("vlz", q, t + ei + .006 * j, .26 * g, .35 - .3 * j, .5, up=12)
st = C["comesOut20"]; ei18 = (st - S(18, .06)) / 36
merry(S(18, .06), ei18, st - .02)
pl("cbz", "Ab2", C["wrongPizz"], .7, -.15, .6); pl("vlz", "A4", C["wrongPizz"] + .004, .5, .2, .4); pl("vlz", "Eb5", C["wrongPizz"] + .42, .42, .25, .4)      # the question of a dog
merry(C["merryAgain"], ei18 * 1.02, C["merryEnd"], bass=C["door21"] + .1, pizz=C["door21"] + .55, zith=C["door21"] + 1.15, g=.92)
pl("harp", "E4", C["merryEnd"] + .02, .6, -.18, 1.6, cents=-18)                                                                                            # its last note hangs, a little flat
ld = C["frost22"]; chord("vct", ["D2", "Eb2"], C["shadow21"], ld, .8, sw=(.1, .7, 1.6), att=.2, rel=.012, loud=True); held("cbt", "D1", C["shadow21"], ld, .9, sw=(.2, 1.4), att=.2, rel=.012); chord("vlt", ["A5", "Bb5"], S(22, -.2), ld, .3, sw=(.1, 1.4), att=.1, rel=.012); drum(BD % "f_1", C["shadow21"], .5)
# ==== 22: the heart of the film. One cello, long notes; a second voice joins when he puts his feet back; the last note stops when the hand closes
T22 = warp([0, 2, 3, 4, 6, 8, 10], [C["heart22"], C["heart22"] + 1.25, C["heart22"] + 1.9, C["heart22"] + 2.55, C["feetBack"], C["feetBack"] + (C["handCloses"] - C["feetBack"]) * .56, C["handCloses"] + .001])
cello([(2,"A4"),(1,"G4"),(1,"G4"),(2,"F4"),(2,"Bb4"),(1,"G4"),(1,"G4")], T22, g=1.05, until=C["handCloses"], warm=.42, slide=.6)
cello([(2,"D4"),(2,"C4")], warp([0, 2, 4], [C["feetBack"] + .05, T22(8), T22(10)]), g=.7, pan=.35, until=C["handCloses"], warm=.5)
# ==== 23-28: the cave. Soft organ and wine glasses, the tune in long values: eight bars over 23-26
a, c, d, wr, e = S(23, .12), S(24) + (SH[24]["framings"][2][1] - S(24)), S(25), C["wrong26"], C["cave26End"]
T23 = warp([0, 12, 15.2, 16, 24, 30, 32], [a, a + (c - a) * .775, c, d, d + (wr - d) * .57, wr, e])
drum(BD % "f_1", S(23, .06), .7, 3); held("ped", "D2", S(23, .02), S(23) + 3.6, .5, sw=(.7, 1.0, .5), att=.08, rel=.5, bus="cave")
p = 0
for ln, nt in TUNE[:24]:
    t, x = T23(p), T23(p + ln); m = midi(nt) + D4; p += ln
    if t >= wr - .02: m -= 1                                                    # the wrong note: major turns to minor under "he comes to me"
    put("cave", tone("gls", m + 12, x - t + .5, att=.12, rel=.45, swell=([0, (x - t) / 2, x - t + .5], [.7, 1, .5])), t, .34, .2); put("cave", tone("org", m, x - t + .08, att=.07, rel=.12), t, .42, -.15)
ORG = [(0, 4, "D3 A3 F#3"), (4, 8, "D3 A3 F#3"), (8, 10, "D3 F#3 A3"), (10, 12, "A2 E3 C#4"), (12, 15.2, "D3 F#3 A3"), (15.2, 16, "Bb2 F3 Bb3"), (16, 18, "G2 D3 B3"), (18, 20, "E3 G3 B3"), (20, 24, "D3 A3 F#3"), (24, 26, "G2 D3 B3"), (26, 28, "A2 E3 G3"), (28, 30, "D3 F#3 A3"), (30, 32, "Bb2 F3 D3")]
for q0, q1, ns in ORG:
    t0, t1 = T23(q0), T23(q1)
    for i, q in enumerate(ns.split()): held("org", q, t0, t1 + .1, .27 if q0 != 15.2 else .4, sw=(.8, 1.0, .85), att=.12, rel=.18 if q1 < 32 else .5, pan=(i - 1) * .4, bus="cave")
    held("ped", ns.split()[0], t0, t1 + .1, .3 if q0 != 15.2 else .5, sw=(.9, 1.0), att=.1, rel=.2 if q1 < 32 else .5, bus="cave")
chord("vc", ["G3", "B3", "D4"], S(25, .1), S(25) + 2.6, .2, sw=(.2, 1.0, .5), att=.5, rel=.8)     # 25 warm: the candle in his hands
# 27: only one candle. 28: sleeping, glass, the first line of the tune
p = 0; T28 = warp([0, 4, 7], [S(28, .1), S(28, 1.55), E(28, -.05)])
for ln, nt in TUNE[:4]: t, x = T28(p), T28(p + ln); p += ln; put("cave", tone("gls", midi(nt) + D5, x - t + .45, att=.1, rel=.4, start=.1), t, .5, .1); put("cave", tone("gls", midi(nt) + D4, x - t + .45, att=.15, rel=.4, start=.1), t, .2, -.2)
# ==== 29: one clear high note
x = tone("fid", "A5", 2.3, False, att=.25, rel=1.3, start=.1, swell=([0, .7, 2.3], [.5, 1, .4])); put("cello", lp(x, 5200), S(29, .06), .42, .15)
# ==== 31: picture 7's cello again, same key, same tempo; cut before its last note on the last frame
cello(TUNE[:3] + LAST, lin(END - 8 * EI, EI), g=1.0, until=END - .004, first=.03)
# ---- a room round it, soft low cut, the dead stops, and out
ir_n = int(1.5 * SR); rng = np.random.RandomState(5)
def room(dec, band): ir = rng.randn(ir_n, 2) * np.exp(-np.arange(ir_n) / SR * dec)[:, None]; ir = sosfilt(butter(2, band, "band", fs=SR, output="sos"), ir, axis=0); return ir / np.sqrt((ir ** 2).sum(0))
MUTE = [(s3, S(4, 1.0) + 1.2), (C["reliefCut"], E(10)), (S(16), T16 - .01), (C["stop17"], S(18, .04)), (st, C["wrongPizz"] - .02), (ld, C["heart22"] - .02), (C["handCloses"], S(23, -.02))]   # real stops: the reverb goes too (40 ms)
for b, wet, cut, dec, band in (("cello", .22, 62, 3.6, [220, 5200]), ("strings", .16, 40, 4.4, [250, 5200]), ("plucks", .17, 45, 4.6, [250, 6000]), ("cave", .42, 45, 2.2, [160, 4200]), ("drums", .1, 30, 4.4, [120, 4000])):
    x = BUS[b]; ir = room(dec, band); x = x + wet * np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1); x = hp(x, cut); g = np.ones(N)
    for m0, m1 in MUTE:
        i, j, f = int(m0 * SR), int(m1 * SR), int(.045 * SR); ramp = np.linspace(1, 0, f); g[i:i+f] = np.minimum(g[i:i+f], ramp); g[i+f:j] = 0
    x = (x * g[:, None])[:int(END * SR)]; x[-int(.004 * SR):] *= np.linspace(1, 0, int(.004 * SR))[:, None]
    pk = np.abs(x).max(); wavfile.write(f"{OUT}/{b}.wav", SR, (x * (.8 / pk)).astype(np.float32)); y = x * (.8 / pk); w = int(.05 * SR); r = np.sqrt((y[:len(y)//w*w].reshape(-1, w, 2) ** 2).mean((1, 2))); print(f"{b:8} peak was {pk:.3f}, sounding mean {20*np.log10(np.sqrt((r[r>.003]**2).mean())):.1f} dB, {len(x)/SR:.2f} s")
