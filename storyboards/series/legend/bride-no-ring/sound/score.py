#!/usr/bin/env python3
# The bride without a ring finger: THE SCORE (A1). Recorded instruments only (VSCO 2 CE + VCSL, both CC0): no synth, no hum, no drone.
# THE WEDDING TUNE (new for this film): a village dance about 1460, 6/8, G mixolydian, dotted quarter = 104, 8 bars:
#   1 G4(2) A4(1) B4(2) G4(1) | 2 D5(3) D5(2) E5(1) | 3 F5(2) E5(1) D5(2) C5(1) | 4 D5(3) B4(3)
#   5 = 1                     | 6 D5(3) G5(2) E5(1) | 7 F5(2) E5(1) C5(2) A4(1) | 8 G4(6)              (counts in eighths)
# Instruments: fiddle / vielle = solo violin (Arco Vib); lute = VCSL English harpsichord, LUTE stop (nearest thing to a lute); recorder = VCSL Baroque Alto Recorder;
#   frame drum = VCSL frame drum; jingles = VCSL tambourine; clapping hands = VCSL claps; low strings / brass = VSCO.
#   python3 storyboards/series/legend/bride-no-ring/sound/score.py [out/instruments]     (git clone --depth 1 sgossner/VSCO-2-CE -> vsco; sgossner/VCSL -> vcsl; needs scipy)
# -> sound/score.ogg + sound/score.json. Every position comes from timing.json (marks, words, shots); nothing here is a typed board time.
import importlib.util, json, os, subprocess, sys, zlib
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END, M, LN = TJ["end"], TJ["marks"], TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
def mk(k, i=0, s=0.0): v = M[k]; return (v[i] if isinstance(v, list) else v) + s
V2 = "../vcsl/"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "vtr": ("Strings/Solo Violin/Trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "hns": ("Brass/F Horn/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "hlu": (V2 + "Chordophones/Zithers/Harpsichord, English/Sustains/Lute", r"Lute_Sus_([A-G]#?\d)_()", "", "", 12),
    "rec": (V2 + "Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Sustain", r"Sus_([A-G]#?\d)_(rr1)_Main", "rr1", "rr1", 12)})
hc.PLUCK |= {"cbp", "spa", "hns", "tbs", "tus", "hlu"}
USE = ["vc", "cb", "vla", "vcs", "cbs", "spc", "cbp", "vas", "spa", "vno", "vtr", "horn", "tbn", "tuba", "hns", "tbs", "tus", "hlu", "rec"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")
hc.INST["vcl"] = ("", "", "p", "f", 0); bank.notes["vcl"] = [z for z in bank.notes["vno"] if z[0] >= midi("D4")]      # the fiddle: the solo violin from D4 up
FD = lambda s: V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrumL_%s_Sum.wav" % s
FDS = lambda s: V2 + "Membranophones/Struck Membranophones/Frame Drum/HDrumS_%s_Sum.wav" % s
TAMB = lambda s: V2 + "Idiophones/Struck Idiophones/Tambourine 1/Tamb1_%s_Mid.wav" % s
CLAP = lambda n: V2 + "Idiophones/Struck Idiophones/Claps/%s.wav" % n

class Rnd:
    """one stream per passage (seeded by its key), so the dance at laugh26 is sample for sample the dance of frame 0"""
    def __init__(s, key): s.x = zlib.crc32(key.encode()) % 2147483646 + 1
    def __call__(s): s.x = (s.x * 16807) % 2147483647; return s.x / 2147483647 * 2 - 1

OUT, ROWS = np.zeros(int((END + 4) * SR)), []
def lay(name, x, t0, db, stop=None, damp=.05, lp=0, fi=0.0):
    """x = a passage as rendered; db = level of its loudest 400 ms over the WHOLE passage (cutting it does not change its level); stop = gone there (damp s)"""
    if lp: x = sosfilt(butter(3, lp, "low", fs=SR, output="sos"), x)
    w = int(.4 * SR); e = np.convolve(x * x, np.ones(w) / w, "same"); x = x * 10 ** (db / 20) / (np.sqrt(e.max()) + 1e-12)
    if stop is not None:
        x = x[:int(round((stop - t0) * SR))].copy(); k = min(len(x), int(damp * SR)); x[len(x) - k:] *= np.linspace(1, 0, k) ** 2
    if fi: k = min(len(x), int(fi * SR)); x[:k] *= np.linspace(0, 1, k)
    i = int(round(t0 * SR)); n = min(len(x), len(OUT) - i)
    if n > 0: OUT[i:i + n] += x[:n]; ROWS.append((name, t0, t0 + n / SR, db))
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k
def one(name, t0, length, db, notes, **k):
    """a small passage: notes = [(inst, note, offset, dur, kwargs)], drums = ('drum', path, offset, gain, kwargs)"""
    c = hc.Cue(bank, length)
    for n in notes:
        if n[0] == "drum": c.drum(n[1], n[2], n[3], **n[4])
        else: c.note(n[0], n[1], n[2], n[3], **n[4])
    lay(name, c.done(True).mean(1), t0, db, **k)
def bows(inst, n, a, b, step=.9, g=.4, lo=.45, bend=0., **k):
    """one note held for b - a seconds from offset a, but a new bow every `step` seconds"""
    m, t, out, i = up(n, 0), a, [], 0
    while t < b - .08:
        d = min(step * (1 + .1 * ((i * 7) % 5 - 2) / 2), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        out.append((inst, m + bend * u, t, d + (.07 if t + d < b - .08 else 0), dict(g=g, swell=(lo, 1.1), glide=bend * (v - u), **{"att": .09, "rel": .09, **k}))); t += d; i += 1
    return out

# ---------------- THE WEDDING TUNE
E8 = 60 / 104 / 3; BAR = 6 * E8
TUNE = [[("G4", 2), ("A4", 1), ("B4", 2), ("G4", 1)], [("D5", 3), ("D5", 2), ("E5", 1)], [("F5", 2), ("E5", 1), ("D5", 2), ("C5", 1)], [("D5", 3), ("B4", 3)],
        [("G4", 2), ("A4", 1), ("B4", 2), ("G4", 1)], [("D5", 3), ("G5", 2), ("E5", 1)], [("F5", 2), ("E5", 1), ("C5", 2), ("A4", 1)], [("G4", 6)]]
G, F_, C = ("G2", ["G3", "B3", "D4"]), ("F2", ["F3", "A3", "C4"]), ("C3", ["C4", "E4", "G4"])
CH = [G, G, F_, G, G, C, F_, G]
MINOR = {"B": "Bb", "E": "Eb"}
def minor(n): return MINOR.get(n[:-1], n[:-1]) + n[-1]
OFF = dict(fiddle=0, rec=-6, lute=-3, drum=-5, jingle=-13, clap=-9)
ALL = ["fiddle", "lute", "rec", "drum", "jingle", "clap"]
def layer(L, bar0, nbars, bar=BAR, lead=0.0, bend_bar=None, is_minor=False, key="dance", cut_at=None):
    """one instrument, bars bar0.. from offset `lead` (negative = the first bar started before the passage). Returns the raw mono passage."""
    c = hc.Cue(bank, lead + nbars * bar + 1.6); r = Rnd(f"{key} {L}"); e = bar / 6
    def note(inst, n, t, d, g=.6, **k):
        u = t + .010 * r(); g = g * (1 + .1 * r())
        if u > -.02: c.note(inst, n, max(0, u), d, g=g, **k)
    def drum(p, t, g, **k):
        u = t + .008 * r(); g = g * (1 + .12 * r())
        if u > -.02: c.drum(p, max(0, u), g, **k)
    for i in range(nbars):
        T, b = lead + i * bar, (bar0 + i) % 8; q = -.5 if bend_bar == i else 0.
        if L in ("fiddle", "rec"):
            p = 0
            for n, k in TUNE[b]:
                m = up(minor(n) if is_minor else n, 0) + q
                if L == "fiddle": note("vcl", m, T + p * e, k * e * (.94 if k > 1 else 1.0) + .02, g=.95 if p in (0, 3) else .78, swell=(1., .85), att=.028, rel=.07, loud=True)
                else: note("rec", m, T + p * e, k * e * .9, g=.8, swell=(.95, 1.), att=.03, rel=.07)
                p += k
        elif L == "lute":
            bass, arp = CH[b]
            if is_minor: arp = [minor(n) for n in arp]
            note("hlu", up(bass, 12) + q, T, e * 2.8, g=1., att=.001, rel=.3)
            note("hlu", up(bass, 19) + q, T + 3 * e, e * 2.6, g=.6, att=.001, rel=.3)
            for j, v, g in [(0, 0, .5), (0, 1, .45), (0, 2, .45), (2, 1, .35), (3, 0, .5), (3, 1, .4), (3, 2, .45), (5, 2, .35)]: note("hlu", up(arp[v], 0) + q, T + j * e + .008 * v, e * 2.4, g=g, att=.001, rel=.25)
        elif L == "drum":
            drum(FD("Hit_v3_rr1" if i % 2 == 0 else "Hit_v2_rr2"), T, 1.0, dur=.9, fade=.2); drum(FD("HitMuted_v2_rr1"), T + 3 * e, .65, dur=.6, fade=.15)
            drum(FDS("HitMuted_v2_rr1"), T + 2 * e, .3, dur=.4, fade=.1); drum(FDS("HitMuted_v2_rr2"), T + 5 * e, .34, dur=.4, fade=.1)
        elif L == "jingle":
            for j, g in [(0, .8), (2, .35), (3, .7), (5, .45)]: drum(TAMB("Hit_v1_rr1" if j in (2, 5) else "Hit_v2_rr1"), T + j * e, g, dur=.45, fade=.15)
        elif L == "clap":
            for j, g in [(0, .55), (3, .9)]:
                for h, name in enumerate(["Clap_rr%d" % (1 + (i + j + z) % 6) for z in (0, 2)] + ["SoloClap_vl%d" % (2 + (i + j) % 3)]): drum(CLAP(name), T + j * e + .012 * h, g * (1. - .22 * h), dur=.35, fade=.08)
    return c.done(False).mean(1)
def band(name, t0, stop, db, layers=ALL, stops=None, damp=.02, lp=0, fi=0.0, bar0=4, **k):
    """the dance from t0 to stop: layers = who plays; stops = {layer: second where it drops out mid-note}"""
    stops = stops or {}; bar = k.get("bar", BAR); nbars = int(np.ceil((stop - t0 - k.get("lead", 0)) / bar)) + 1
    nbars = max(nbars, 8)
    for L in layers: lay(f"{name} {L}", layer(L, bar0, nbars, **k), t0, db + OFF[L], stop=min(stop, stops.get(L, stop)), damp=damp, lp=lp, fi=fi)

# 1A: LOUD from frame 0, everybody in the middle of the dance, cut dead on `cutoff`
band("1 dance", 0.0, mk("cutoff"), -15.5, damp=.008)
# 2: one very low, soft lute note after "Shh"
t = LN["L02"]["words"][0][2] + .12; one("2 low lute", t, min(1.9, S(3) - t), -27, [("hlu", "G2", 0, min(1.9, S(3) - t), dict(g=1., att=.002, rel=.5))])
# 3: a thin high fiddle harmonic from ringUp3; a short sour cluster at touch3; nothing at bite3
a, b = mk("ringUp3"), mk("touch3"); one("3 harmonic", a, b - a, -29, bows("vno", "A6", 0, b - a, step=1.2, g=.5, lo=.5, att=.3, rel=.05), damp=.02, stop=b)
one("3 sour cluster", b, .6, -21, [("vno", n, 0, .55, dict(g=.6, swell=(1.3, .3), att=.008, rel=.2, loud=True)) for n in ("E5", "F5", "F#5")] + [("vas", "B3", 0, .55, dict(g=.5, swell=(1.3, .3), att=.01, rel=.2)), ("vas", "C4", 0, .55, dict(g=.5, swell=(1.3, .3), att=.01, rel=.2))], stop=b + .6, damp=.15)
# 4: the tune again, muffled, from the next room; at inst[0] the recorder drops out in the middle of the phrase
band("4 next room", S(4), S(5), -22, layers=["fiddle", "lute", "rec", "drum", "clap"], stops=dict(rec=mk("inst", 0)), lp=1100, fi=.15, bar0=0, key="next")
# 5: the dance, full and merry, no recorder; at stroke5 a quarter tone flat for one bar. 6: on, a little too fast. 7: dead at knife7
a, b, st = S(5), S(6), mk("stroke5"); k = int(np.ceil((st - a) / BAR)); lead = st - a - k * BAR
full = ["fiddle", "lute", "drum", "jingle", "clap"]
band("5 dance", a, b, -18, layers=full, bar0=(5 - k) % 8, lead=lead, bend_bar=k, key="five", damp=.03)
done = int(round((b - a - lead) / BAR))
band("6 too fast", b, mk("knife7"), -18, layers=full, bar0=(5 - k + done) % 8, bar=BAR * .9, key="six", damp=.006)
# 8: one lute, slow, the tune in minor; breaks off at inst[1]
a, b = S(8), mk("inst", 1); e = (b - a) / 3.6; p, ns = 0, []
for n, k in TUNE[0] + TUNE[1]:
    if p * e < b - a: ns.append(("hlu", up(minor(n), -12), p * e, k * e * 1.5, dict(g=.9, att=.002, rel=.3)))
    p += k
one("8 lute minor", a, b - a + .1, -23, ns, stop=b, damp=.012)
# 9: running low strings and frame drum, stop at door9; one warm cello chord for the door, a little wrong (the second in it)
a, b = mk("run9"), mk("door9"); q = 60 / 104 / 2; ns, i, t = [], 0, .0
while t < b - a - .05:
    n = ["G2", "G2", "A2", "G2", "Bb2", "A2"][i % 6]
    ns += [("spc", n, t, q * .95, dict(g=.9 if i % 3 == 0 else .65, att=.001, loud=True)), ("cbp", up(n, -12), t, q, dict(g=.8 if i % 3 == 0 else .4, att=.001, rel=.15, loud=True))]
    ns.append(("drum", FD("Hit_v2_rr1" if i % 3 == 0 else "HitMuted_v2_rr2"), t, .9 if i % 3 == 0 else .4, dict(dur=.5, fade=.1))); t += q; i += 1
one("9 running", a, b - a, -19, ns, stop=b, damp=.015)
ch = S(10) - b + .25; one("9 door chord", b + .02, ch, -22, [("vcs", n, j * .015, ch - .05, dict(g=.6, swell=(1., .7), att=.12, rel=.6)) for j, n in enumerate(["G2", "D3", "B3", "A3"])], stop=S(10) + .1, damp=.5)
# 10: nothing under "Whose rings are these?"; at shadow10 a low cluster slides in
a, b = mk("shadow10"), S(11); one("10 cluster", a, b - a, -24, [(i, n, 0, b - a, dict(g=.6, swell=(.12, 1.2), glide=-.6, att=.5, rel=.25)) for i, n in [("cbs", "D2"), ("cbs", "Eb2"), ("vcs", "E3"), ("vcs", "F3")]], stop=b, damp=.3, fi=.4)
# 11: low strings step by step with his steps and hers; one viola high
steps = [mk("step11", 0), mk("step11", 1), mk("back11", 0), mk("back11", 1), mk("back11", 2)]
for j, (t, n) in enumerate(zip(steps, ["D3", "C#3", "C3", "B2", "Bb2"])):
    one(f"11 step {j + 1}", t, .75, -21.5, [("vcs", n, 0, .55, dict(g=.7, swell=(1.2, .5), att=.012, rel=.2, loud=True)), ("cbp", up(n, -12), 0, .7, dict(g=.8, att=.001, rel=.2, loud=True))])
a, b = S(11, .2), S(12); one("11 high viola", a, b - a, -30, bows("vas", "F5", 0, b - a, step=1.4, g=.5, lo=.55, att=.3, rel=.2), stop=b, damp=.3, fi=.4)
# 12: the tune slow and solemn, lute + fiddle, like a procession
a, b = S(12, .05), S(13); e = 2.3 / 6; ns = []
for i in range(2):
    p = 0
    for n, k in TUNE[i]:
        ns.append(("vcl", n, (i * 6 + p) * e, k * e + .04, dict(g=.75, swell=(.75, 1.), att=.12, rel=.15))); p += k
    bass, arp = CH[i]
    for j, nn in enumerate([up(bass, 12), arp[0], arp[2]]): ns.append(("hlu", nn, i * 6 * e + j * .09, 6 * e, dict(g=.9 - .2 * j, att=.001, rel=.6)))
    ns.append(("hlu", up(bass, 19), (i * 6 + 3) * e, 3 * e, dict(g=.6, att=.001, rel=.5)))
one("12 procession", a, b - a, -22, ns, stop=b, damp=.25)
# 13: only the frame drum: one soft beat on `three`, one on `four`; on `five` nothing
for j, k in enumerate(["three", "four"]): one(f"13 drum {k}", mk(k), .9, -22, [("drum", FD("Hit_v2_rr%d" % (j + 1)), 0, .8, dict(dur=.85, fade=.3))])
# 14: held breath: one thin fiddle note from slide14 to SLID; after smile14 the tune comes back WHOLE, warm. 15: goes on, quieter. 16: stops mid-note at drip 0
a, b = mk("slide14"), mk("SLID"); one("14 one note", a, b - a, -28, bows("vno", "D6", 0, b - a, step=2., g=.5, lo=.5, att=.25, rel=.02), stop=b, damp=.01)
a, b, z = mk("smile14"), mk("drip", 0), S(15)
whole = {L: layer(L, 0, 8, key="whole") for L in ALL}
for L, x in whole.items():
    db = -17.5 + OFF[L] - (3 if L in ("clap", "jingle") else 0)
    g = np.ones(len(x)); i = int((z - a - .3) * SR); j = int((z - a + .3) * SR); g[i:j] = np.linspace(1, .5, j - i); g[j:] = .5      # 15: quieter
    w = int(.4 * SR); env = np.convolve(x * x, np.ones(w) / w, "same"); y = (x * g)[:int((b - a) * SR)] * 10 ** (db / 20) / np.sqrt(env.max())
    k = int(.012 * SR); y[-k:] *= np.linspace(1, 0, k) ** 2; i0 = int(round(a * SR)); OUT[i0:i0 + len(y)] += y; ROWS.append((f"14-15 whole {L}", a, a + len(y) / SR, db))
# 16: a high fiddle tremolo grows from sag16 to FALL
a, b = mk("sag16"), mk("FALL"); one("16 tremolo", a, b - a, -20, [("vtr", "E6", 0, b - a + .05, dict(g=.7, swell=(.08, 1.3), att=.1, rel=.01, loud=True)), ("vtr", "F6", 0, b - a + .05, dict(g=.45, swell=(.04, 1.3), att=.2, rel=.01, loud=True))], stop=b, damp=.015)
# 17: fast low strings to HISS
a, b = mk("grab17"), mk("HISS"); q = .148; ns, i, t = [], 0, 0.
while t < b - a - .04:
    n = ["D2", "D2", "Eb2", "D2", "E2", "Eb2", "F2", "E2"][i % 8]; u = t / (b - a)
    ns += [("spc", up(n, 0), t, q, dict(g=.5 + .5 * u, att=.001, loud=True)), ("spa", up(n, 12), t + .006, q, dict(g=.25 + .4 * u, att=.001, loud=True))]; t += q; i += 1
one("17 fast low strings", a, b - a, -18, ns, stop=b, damp=.012)
# 18: the scream hit (brass cluster, low drums, torn strings), cut dead at .6 s; at rise18 low brass breathing in
z = mk("scream"); ns = [("drum", hc.BD % "fff_1", 0, 1.0, {}), ("drum", hc.GIANT % "ff_1", 0, .85, {}), ("drum", hc.TIMP % (2, "v4"), 0, .6, {})]
ns += [(i, n, 0, .6, dict(g=.85, att=.001, rel=.01, loud=True)) for i, n in [("tus", "C2"), ("tbs", "C3"), ("tbs", "Db3"), ("tbs", "F#3"), ("hns", "C4"), ("hns", "Db4")]]
ns += [(i, n, 0, .6, dict(g=.55, swell=(1.3, .7), glide=gl, att=.006, rel=.008, loud=True)) for i, n, gl in [("vla", "D4", 6), ("vla", "Eb4", -5), ("vc", "D3", -5), ("vc", "Ab3", 5), ("vas", "A5", -4), ("vno", "Bb5", 3)]]
one("18 SCREAM HIT", z, .6, -13.5, ns, stop=z + .6, damp=.01)
a, b = mk("rise18"), S(19); one("18 brass breathes in", a, b - a, -19, [(i, n, 0, b - a, dict(g=.8, swell=(.1, 1.3), att=.45, rel=.05, loud=True)) for i, n in [("tuba", "D1"), ("tbn", "D2"), ("tbn", "A2"), ("horn", "Eb3")]], stop=b, damp=.08, fi=.25)
# 19: under her voice nothing but one very low bowed bass (the benches fall before and after)
a, b = mk("low19"), S(20); one("19 low bass", a, b - a, -26, bows("cbs", "C#1", 0, b - a, step=1.6, g=.8, lo=.6, att=.35, rel=.3), stop=min(b, mk("silence20")), damp=.4, fi=.3)
# 20, 21: NOTHING
# 22-23: one violin alone, tender, the tune at half speed; from gold22 a second one below; it holds and breaks off at ringOff23
a, g_, z = S(22, .1), mk("gold22"), mk("ringOff23"); e = 2 * E8
SCALE = [midi(n) for n in ["D3", "E3", "F3", "G3", "A3", "B3", "C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5", "D5", "E5", "F5", "G5", "A5"]]
solo, second, p, last = [], [], 0, None
for i in (0, 1, 2, 3):
    for n, k in TUNE[i]:
        t = p * e; p += k
        if t >= z - a - .1: break
        d = k * e + .12
        if i == 3 or t + d > z - a - .6: d = z - a - t
        ex = dict(g=.85, swell=(.55, 1.1) if k > 1 else (.9, 1.), att=.14 if k > 1 else .07, rel=.14)
        if last is not None and midi(n) - last >= 3: solo.append(("vcl", midi(n), t, .16, dict(g=.55, glide=0, att=.06, rel=.08))); solo.append(("vcl", midi(n) - .35, t + .06, d - .06, dict(ex, glide=.35 * min(1, .3 / d))))
        elif d > 1.6: solo += bows("vcl", n, t, t + d, step=1.3, g=.85, lo=.6, att=.14, rel=.14)
        else: solo.append(("vcl", midi(n), t, d, ex))
        last = midi(n)
        low = SCALE[SCALE.index(midi(n)) - 5]      # a sixth below
        if t + d > g_ - a + .1:
            t2 = max(t, g_ - a); second += bows("vno", low, t2, t + d, step=1.3, g=.6, lo=.55, att=.3 if t2 == g_ - a else .14, rel=.14)
        if i == 3: break
    if i == 3: break
one("22-23 violin", a, z - a, -20, solo, stop=z, damp=.012)
one("22-23 second violin", a, z - a, -24.5, second, stop=z, damp=.012)
# 23: after CLINK silence. 24: the tune slow on one tired lute; the fiddle joins at lookBack24
a, b = max(S(24), mk("CLINK") + .92), S(25); e = 2.1 / 6; ns, fid, p = [], [], 0; lb = mk("lookBack24") - a
for i in (0, 1):
    for n, k in TUNE[i]:
        t = p * e + .02 * (p % 3 == 0); p += k
        ns.append(("hlu", up(n, -12), t, k * e * 1.1, dict(g=.9, att=.002, rel=.6)))
        if t + k * e > lb: t2 = max(t, lb); fid.append(("vcl", n, t2, t + k * e - t2 + .06, dict(g=.6, swell=(.6, 1.), att=.25, rel=.15)))
    ns.append(("hlu", up(CH[i][0], 12), i * 6 * e, 4 * e, dict(g=.7, att=.002, rel=.8)))
one("24 tired lute", a, b - a, -23, ns, stop=b, damp=.15); one("24 fiddle joins", a, b - a, -26, fid, stop=b, damp=.15)
# 25: the tune from afar, next room, merry, nobody listens
band("25 afar", S(25), mk("laugh26"), -26, layers=["fiddle", "lute", "rec", "drum", "clap"], lp=900, bar0=0, key="afar", fi=.4, damp=.01)
# 26: LOUD and whole at laugh26, exactly the music of frame 0. 27: under the bride; thinner at stroke27; only the fiddle from eyes27; cut dead at `black`
a, z = mk("laugh26"), mk("black")
band("26-27 dance", a, z, -15.5, stops=dict(rec=mk("stroke27"), jingle=mk("stroke27"), clap=mk("stroke27"), drum=mk("eyes27"), lute=mk("eyes27")), damp=.008)

OUT = OUT[:int(END * SR)]; g = min(1.0, .89 / np.abs(OUT).max()); os.makedirs(f"{ROOT}/out/legend-bn", exist_ok=True); tmp = f"{ROOT}/out/legend-bn/score.wav"; wavfile.write(tmp, SR, (OUT * g).astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/score.ogg"], check=True)
json.dump({"scale": round(float(g), 4), "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:28s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", g)
