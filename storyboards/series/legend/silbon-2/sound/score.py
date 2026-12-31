#!/usr/bin/env python3
# El Silbón (new film): THE SOUND, part 2: THE SCORE, from the first frame to the last (Jonny: "the whole video could use some music as well to support the emotion"). Played instruments only.
#   /tmp/vv/bin/python score.py      -> out/legend-slb-sound/music.npy + music-cuatro.ogg / music-orchestra.ogg here. All seconds come from timing.json.
# Instruments (all CC0): see cuts.py. CUATRO = ukulele samples, the low ones from the nylon guitar, tuned like a cuatro, its B string LOOSE (a little flat, and it buzzes), with single strums of a real Venezuelan cuatro in the joropo.
# THE LULLABY (our own, 8 bars of 3/4, D major): a call that jumps up a sixth and comes down by steps. Its last note is the D. That D is what is missing in 19 to 21; at the word "shirt" it comes, as D sharp.
#   1 to 4 cuatro alone, worry under it | 5 her drawing, the same tune in the minor | 6 the chords are gone | 7 one bow, one loose string | 8 to 11 joropo in 6/8, locked to his feet (two feet = one bar), fuller at every cut | kick11 it breaks apart
#   12 to 15 single notes with holes, 14 one held string | 16 low strings and one drum | 17 everything slides up, see17 wide and cold | 18 two swells, a hole for the whistle between them | 19 to 21 the lullaby with half of it missing
from cuts import *
I = hc.INST; I.clear()
I.update({"vc": ("Strings/Cello Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "vct": ("Strings/Cello Section/trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "cb": ("Strings/Solo Contrabass/SusVib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12),
    "va": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vn": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "sc": ("Strings/Cello Section/spic", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12), "sv": ("Strings/Violin Section/Spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "sa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "pc": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "hn": ("Brass/F Horn/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "tb": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "tu": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "hp": ("Strings/Harp", r"_([A-G]#?\d)_(m?[pf])", "mf", "mf", 0)})
hc.PLUCK |= {"sc", "sv", "sa", "pc", "hp"}
bank = hc.Bank(INST + "vsco"); bank.notes["vct"] = [z for z in bank.notes["vct"] if z[0] != 59]; CU, OR = np.zeros((N, 2)), np.zeros((N, 2)); ROWS = []
def check_oct():                                                     # the names in the library are an octave off in places: measure once, correct
    for k in list(I):
        zs = [z for z in bank.notes[k] if 45 <= z[0] <= 76] or bank.notes[k]; offs = []
        for m, v, p in zs[::max(1, len(zs) // 5)]:
            r, a = bank.load(p, k not in hc.PLUCK); x = a[int(.1 * r):int(.9 * r)].mean(1); X = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / r); best = max(range(-24, 25, 12), key=lambda o: sum(np.log(1e-9 + X[np.abs(f - 440 * 2 ** ((m + o - 69) / 12) * h).argmin() - 8:][:17].max()) for h in (1, 2, 3)) - .15 * abs(o) + 1.2 * np.log(1e-9 + X[np.abs(f - 440 * 2 ** ((m + o - 69) / 12)).argmin() - 8:][:17].max())); offs.append(best)
        o = int(np.median(offs)); print(k, offs, end=" | ")
if "oct" in sys.argv: check_oct(); sys.exit()
def orch(name, a, z, d, notes, damp=.05, hi=None, room=0.):          # notes: (inst, note, from, to, g, swell, extra); d = loudness of its loudest second (dB, K-weighted)
    z = min(z, END); a = max(0., a); cu = hc.Cue(bank, z - a)
    for inst, n, u, v, g, sw, ex in notes:
        if min(v, z) - max(u, a) < .03: continue                     # a timing that leaves no room for the note
        cu.note(inst, n, max(0, u - a), min(v, z) - max(u, a), g=g, swell=sw, **{"att": .25, "rel": .2, "loud": True, **ex})
    x = cu.done(True)[:int((z - a) * SR)]; k = min(len(x), int(damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
    if hi: x = lp(x, hi)
    x = lv(x, d); lay(OR, a, x); ROWS.append((name, round(a, 2), round(z, 2), d))
    if room: lay(OR, a, wet(x, PLAIN, room))
def lv(x, d): return x * db(d) / (np.sqrt(runmax((kw(x) ** 2).sum(1), SR)) + 1e-12)
def load_plucks(files):
    G = {}
    for f in files:
        a = rd(f); a = a[max(0, int(np.argmax(np.abs(a) > .06 * np.abs(a).max())) - int(.002 * SR)):]; G[midi(os.path.basename(f)[:-5])] = a / np.sqrt((a[:int(.4 * SR)] ** 2).mean()) * .1
    return G
UK, GT = load_plucks([f for f in glob.glob(INST + "uke/samples/*.flac") if "tap" not in f]), load_plucks(glob.glob(INST + "guitar/**/samples/*.flac", recursive=True))
def pluck(m, dur, g, loose=False, bank_=None):
    B = bank_ or (UK if m >= 58 else GT); k0 = min(B, key=lambda z: abs(z - m)); m = m - (.22 if loose else 0); a = B[k0]; r = 2 ** ((m - k0) / 12); n = min(int(dur * SR), int((len(a) - 2) / r)); y = np.interp(np.arange(n) * r, np.arange(len(a)), a) * g; z = min(n, int(.12 * SR)); y[-z:] *= np.linspace(1, 0, z)
    if loose:                                                          # the loose string rattles on the wood: only the peaks of each swing touch it
        e = np.sqrt(np.convolve(y * y, np.ones(1323) / 1323, "same")) + 1e-9; b = np.maximum(0, y / e - .9); b = hp(b * e, 1300); y = y + b * .9
    return y
LOOSE = {59, 71}                                                       # the B string
def cuatro(name, t0, q, notes, d, z, room=.16, pan=-.12, loose=True, bank_=None):   # (beat, note, beats, strength)
    z = min(z, END); x = np.zeros(int((z - t0) * SR))
    for b, n, k, g in notes:
        m = midi(n) if isinstance(n, str) else n; y = pluck(m, max(.5, k * q * 1.4), g, loose and round(m) in LOOSE, bank_); i = int(b * q * SR)
        if 0 <= i < len(x): x[i:i + len(y)] += y[:len(x) - i]
    x = fade(x, .001, .35); x = lv(st(x, pan), d); lay(CU, t0, x); lay(CU, t0, wet(x, HUT, room)); ROWS.append((name, round(t0, 2), round(z, 2), d))
Z = lambda *a: a
# the lullaby: (beat, note, length)
TUNE = [(0, "F#4", 1), (1, "D5", 1.5), (2.5, "C#5", .5), (3, "B4", 2), (5, "F#4", 1), (6, "G4", 1), (7, "B4", 1.5), (8.5, "A4", .5), (9, "F#4", 3), (12, "E4", 1), (13, "G4", 1), (14, "B4", 1), (15, "A4", 1.5), (16.5, "F#4", .5), (17, "D4", 1), (18, "E4", 1), (19, "G4", 1), (20, "C#5", 1), (21, "D5", 3)]
BASS = [("D3", "A3", "D4"), ("B2", "F#3", "B3"), ("G2", "D3", "B3"), ("D3", "A3", "D4"), ("E3", "B3", "E4"), ("D3", "A3", "D4"), ("A2", "G3", "C#4"), ("D3", "A3", "D4")]
def lull(a=0, b=8, tune=.95, low=.5, skip=(), bars=BASS): return [(t - 3 * a, n, k, tune * (1. if t % 3 == 0 else .86)) for t, n, k in TUNE if 3 * a <= t < 3 * b and t not in skip] + [(3 * i + j, c[j], 2.6 if not j else 1.4, low * (1. if not j else .6)) for i, c in ((i - a, bars[i]) for i in range(a, b)) for j in range(3)]
def sing(inst, octv, t0, q, a=0, b=8, g=.8, tr=0, **ex): return [(inst, midi(n) + 12 * octv + tr, t0 + (t - 3 * a) * q, t0 + (t - 3 * a + k) * q + .12, g, (.75, 1.05) if k > 1 else (.85, .95), {**dict(att=.12, rel=.3), **ex}) for t, n, k in TUNE if 3 * a <= t < 3 * b]
CH = dict(D=("D2", "A2", "F#3"), Bm=("B1", "F#2", "D3"), G=("G1", "D2", "B2"), Em=("E2", "B2", "G3"), A=("A1", "E2", "C#3"), Fs=("F#1", "C#2", "A#2"))
def pads(t0, q, bars, g=.42, w=("cb", "vc", "va"), up=0, **ex): return [(w[j], midi(n) + up, t0 + 3 * q * i, t0 + 3 * q * (i + 1) + .25, g * (1.1 if j == 0 else 1.), (.65, 1.), {**dict(att=.35, rel=.4, pan=(0, -.25, .25)[j]), **ex}) for i, c in enumerate(bars) for j, n in enumerate(CH[c])]

# ---- 1 to 4, the new opening: the cuatro begins with the picture, the lullaby exactly once until 5. Under it something leans; in 2 it stands there
q = S(5) / 24; a = 0.
cuatro("1-4 the lullaby", 0., q, lull(0, 8, skip=(21,)), -21.5, S(5, .3))
orch("1 worry", 0., S(2, .1), -28, [Z("cb", "D2", 0, S(2, .1), .7, (.8, .9), dict(att=.03)), Z("vc", "A2", 0, S(2, .1), .45, (.5, .9), dict(att=.1, pan=-.2)), Z("va", "C#4", .9, S(2, .1), .25, (.2, 1.1), dict(att=.5, pan=.3))], .2, 5000)
orch("2 he stands over the hut", S(2), S(3, .15), -16.5, [Z("cb", "B1", S(2), S(3, .15), .9, (.8, 1.3), dict(att=.02, rel=.3)), Z("vct", "F#2", S(2), S(3, .15), .5, (.5, 1.3), dict(att=.05, pan=-.2, rel=.3)), Z("vct", "C3", S(2, .5), S(3, .15), .35, (.2, 1.3), dict(att=.4, pan=.25, rel=.3))], .35, 3500)
orch("3 he stands in the door", S(3), FR(3, "C") + .05, -28, [Z("cb", "G1", S(3), FR(3, "B"), .7, (.6, .9), {}), Z("vc", "D2", S(3), FR(3, "B"), .4, (.5, .8), dict(pan=-.2)), Z("va", "B3", S(3, .4), FR(3, "B"), .22, (.2, .9), dict(att=.8, pan=.3)), Z("cb", "A1", FR(3, "B"), FR(3, "C"), .7, (.7, 1.), {}), Z("vc", "E2", FR(3, "B"), FR(3, "C"), .4, (.6, 1.), dict(pan=-.2)), Z("va", "A#3", FR(3, "B2"), FR(3, "C"), .3, (.2, 1.1), dict(att=.3, pan=.3))], .1, 4500)
orch("3C the dog holds him", FR(3, "C"), S(4, .1), -23.5, [Z("cb", "D#2", FR(3, "C"), S(4, .1), .9, (1.15, .7), dict(att=.02, rel=.5)), Z("vct", "D#3", FR(3, "C"), S(4, .05), .3, (.7, .3), dict(att=.04, pan=.2)), Z("va", "A3", FR(3, "C") + .2, S(4, .1), .25, (.2, .8), dict(att=.4, pan=-.3))], .4)
orch("4 the empty peg", S(4), S(5, .2), -26, [Z("cb", "E2", S(4), FR(4, "B"), .7, (.6, 1.), {}), Z("vc", "B2", S(4), FR(4, "B"), .45, (.5, 1.), dict(pan=-.2)), Z("va", "F#3", FR(4, "P"), FR(4, "B"), .4, (.3, 1.1), dict(att=.3, pan=.3)), Z("cb", "A1", FR(4, "B"), S(5, .2), .7, (.7, .9), {}), Z("vc", "E2", FR(4, "B"), S(5, .2), .45, (.6, 1.), dict(pan=-.2)), Z("va", "C#4", FR(4, "B"), S(5, .2), .35, (.4, 1.), dict(att=.3, pan=.25)), Z("vno", "E5", FR(4, "C"), S(5, .2), .3, (.2, 1.), dict(att=.6, pan=.2))], .25, 6500, .08)
# ---- 5: her drawing on the wall (31 Dec 2026: no golden memories any more). The same tune goes on, warm, cuatro and strings, but its chords have turned to the minor and something low leans in with his shadow
q5 = (S(6) - S(5)) / 9; a = S(5); BR = ("Bm", "A", "G"); B5 = BASS[:5] + [("B2", "F#3", "D4"), ("A2", "E3", "C#4"), ("G2", "D3", "B3")]
cuatro("5 cuatro", a, q5, lull(5, 8, 1., .45, bars=B5), -19.5, S(6, .05))
cuatro("5 second guitar", a, q5, [(3 * i + j * .5, midi(CH[c][(0, 1, 2, 1, 2, 1)[j]]) + (12, 12, 12, 24, 12, 12)[j], .9, .7 if j else 1.) for i, c in enumerate(BR) for j in range(6)], -26, S(6, .05), .16, .4, False, GT)
orch("5 strings", a, S(6, .1), -21.5, sing("vn", 0, a, q5, 5, 8, .4, pan=.2) + sing("vc", -1, a, q5, 5, 8, .5, pan=-.2) + pads(a, q5, BR, .42), .15, 6500, .12)
orch("5 his shadow", a, S(6, .1), -27, [Z("cb", "B1", a, FR(5, "E"), .8, (.3, 1.1), dict(att=.3)), Z("vct", "F#2", FR(5, "A2"), FR(5, "E"), .5, (.2, 1.2), dict(att=.2, pan=.3)), Z("cb", "A#1", FR(5, "E1"), S(6, .1), .6, (.3, 1.), dict(att=.3))], .2, 3500)
MAR = [rd(INST + f"vsco/VSCO 1 Percussion/varWood/maraca{k}.wav") for k in (1, 2, 3, 4, 5)]; MAR = [hp(m, 500) / np.abs(m).max() for m in MAR]
def maracas(name, hits, d, pan=.45): x = np.zeros((N, 2)); [lay(x, t - rise(MAR[k % 5]), st(MAR[k % 5] * g, pan)) for t, k, g in hits]; i, j = int(max(0, hits[0][0] - .1) * SR), int(min(END, hits[-1][0] + .5) * SR); lay(CU, i / SR, lv(x[i:j], d)); ROWS.append((name, round(i / SR, 2), round(j / SR, 2), d))
# ---- 6: the tune goes on, but its chords are gone
q6 = (E(6) - S(6)) / 9
cuatro("6 alone", S(6), q6, [(t, n, k, g) for t, n, k, g in lull(0, 3, .9, 0.) if g > .1], -23.5, E(6, .3), .3)
orch("6 what is under it", S(6, .05), E(6, .2), -28, [Z("cb", "B1", S(6, .05), Q["jaw6"], .7, (.6, .8), {}), Z("cb", "A#1", Q["jaw6"], E(6, .2), .75, (.8, 1.), dict(att=.08)), Z("vct", "F2", Q["jaw6"] + .2, E(6, .2), .4, (.2, 1.1), dict(pan=-.2)), Z("va", "C#4", Q["rip6"], E(6, .2), .3, (.5, .9), dict(att=.03, pan=.3))], .2, 4500)
# ---- 7: dark and close. One bow, and the loose string
orch("7 one bow", S(7), S(8, .1), -24.5, [Z("vc", "B1", S(7), S(8, .1), .9, (.6, 1.15), dict(att=.2, rel=.1)), Z("cb", "B1", S(7, .4), S(8, .1), .4, (.3, 1.1), dict(att=.5)), Z("vc", "C2", Q["shut7"], S(8, .1), .5, (.4, 1.3), dict(att=.2, pan=.2))], .04, 2600)
cuatro("7 the loose string", Q["feel7"], 1., [(t - Q["feel7"], n, 1.4, g) for t, n, g in ((Q["feel7"], "B3", .8), (Q["knock7"] + .33, "B4", 1.), (ve("L09") + .02, "B3", 1.), (ve("L09") + .22, "C4", .8), (Q["shut7"] + .1, "B3", 1.), (E(7) - .45, "B4", .9))], -24, S(8, .1), .06)
# ---- 8 to kick11: JOROPO. His feet are the clock: one foot = three eighths of a 6/8; the cuatro slaps on the third and the sixth (the hand on the strings)
KI = Q["kick11"]; ft = [t for t in Q["steps"] if t < KI - .02]; p0 = ft[0]; f = ft[1] - ft[0]; pre = [p0 - f * k for k in range(int((p0 - S(8)) / f), 0, -1)]; ft = pre + ft
CHUCK = rd(INST + "uke/samples/chuck.wav"); CHUCK = CHUCK / np.abs(CHUCK).max(); REAL = {}
for k, (t, m, minor) in enumerate([(129.40, "B", 1), (78.11, "B", 1), (76.90, "B", 1), (81.34, "A", 0), (105.70, "A", 0), (54.54, "A", 0)]): y = cut(180326, t, .85, 90); y = y[int(max(0, rise(y) - .01) * SR):]; REAL.setdefault(m, []).append(y / np.abs(y).max())
def real(c, k): m, s = {"Bm": ("B", .17), "Em": ("B", 5.17), "G": ("A", -1.83), "A": ("A", .17), "Fs": ("A", -2.83), "D": ("A", 5.17)}[c]; y = REAL[m][k % 3]; return speed(y, 2 ** (s / 12))
SHAPE = dict(Bm=("B3", "D4", "F#4", "B4"), Em=("B3", "E4", "G4", "B4"), G=("B3", "D4", "G4", "B4"), A=("A3", "E4", "A4", "C#5"), Fs=("A#3", "E4", "F#4", "C#5"), D=("A3", "D4", "F#4", "D5"))
def strum(x, t, c, g, up=False, long=.5, k=0):
    ns = SHAPE[c][::-1] if up else SHAPE[c]
    for j, n in enumerate(ns): y = pluck(midi(n), long, g * (.9 if j else 1.) * (.8 if up else 1.), midi(n) in LOOSE); lay(x, t + .009 * j, st(fade(y, .001, .08), -.2 + .1 * j))
    if not up and long > .3: y = real(c, k); lay(x, t, st(fade(y[:int((long + .15) * SR)], .001, .1) * g * .42, .15))
PROG = ["Bm", "Bm", "Em", "Fs", "Bm", "G", "A", "Fs"]                   # one chord per bar (two feet)
x = np.zeros((N, 2)); low, hits, drum = [], [], []; LV = lambda t: 0 if t < p0 - .01 else 1 if t < S(9) else 2 if t < FR(9, "B") else 3 if t < FR(9, "C") else 2 if t < FR(9, "E") else 3 if t < S(10) else 4 if t < Q["teeth10"] else 5 if t < FR(10, "B2") else 6
for i, t in enumerate(ft):
    c = PROG[(i // 2) % 8]; e = f / 3; l = LV(t); g = .55 + .075 * l; dn = i % 2 == 0; root = CH[c][0]; fifth = CH[c][1]
    if l >= 1 or dn:
        strum(x, t, c, g * (1. if dn else .85), long=e * 2.2, k=i)
        if l >= 1: strum(x, t + e, c, g * .6, True, e * 1.2)
        lay(x, t + 2 * e - .004, st(CHUCK * g * .11 * (1. if l >= 1 else .5), -.1))
        if l >= 4: strum(x, t + 2.5 * e, c, g * .5, True, e * .7)
    low.append(Z("pc", midi(root) + 12 if midi(root) < 30 else root, t, t + f, .9, (1, 1), {})); 
    if l >= 1: low.append(Z("sc", midi(fifth if not dn else root) + 12, t + 2 * e, t + f, .55 + .05 * l, (1, 1), dict(att=.002)))
    if l >= 2: low += [Z("sc", midi(root) + 12, t, t + e, .6 + .05 * l, (1, 1), dict(att=.002)), Z("sc", midi(root) + 12, t + e, t + 2 * e, .4, (1, 1), dict(att=.002))]
    if l >= 3: low += [Z("sa", midi(SHAPE[c][1 + (h % 2)]), t + h * e, t + h * e + .3, .42 + .05 * l, (1, 1), dict(att=.002, pan=.3)) for h in (0, 1, 2)]
    if l >= 5: low += [Z("sv", midi(SHAPE[c][(3, 2, 3)[h]]) + 12, t + h * e, t + h * e + .3, .5, (1, 1), dict(att=.002, pan=-.35)) for h in (0, 1, 2)]
    if l >= 1: hits += [(t + h * e, h + i, (.9, .45, .7)[h]) for h in range(3)] + ([(t + (h + .5) * e, h, .3) for h in range(3)] if l >= 3 else [])
    if l >= 4 and dn: drum.append(t)
a, z = S(8), KI; i0, i1 = int(a * SR), int((z + .25) * SR); x[int(KI * SR):] *= np.exp(-np.arange(N - int(KI * SR)) / SR * 14)[:, None]; seg = lv(x[i0:i1], -18.5); lay(CU, a, seg); lay(CU, a, wet(seg, HUT, .1)); ROWS.append(("8-11 joropo cuatro", round(a, 2), round(z, 2), -18.5))
low = [Z(i, n, u, min(v, KI), g, s, e) for i, n, u, v, g, s, e in low]; orch("8-11 low strings, joropo", a, z, -18.5, low, .02)
orch("8-10 long bows under it", S(8), Q["teeth10"], -25, [Z("vct", "B2", S(8), S(9), .4, (.3, .9), dict(pan=-.2)), Z("vct", "D3", S(9), FR(9, "B"), .4, (.6, 1.), dict(pan=-.2)), Z("vct", "E3", FR(9, "B"), FR(9, "C"), .4, (.6, 1.), dict(pan=.2)), Z("vct", "D3", FR(9, "C"), FR(9, "E"), .4, (.7, .9), dict(pan=-.2)), Z("vct", "E3", FR(9, "E"), S(10), .4, (.6, 1.2), dict(pan=.2)), Z("va", "F#4", S(10) - .4, Q["teeth10"], .4, (.2, 1.4), dict(glide=1, pan=.3)), Z("vct", "F#3", S(10), Q["teeth10"], .4, (.5, 1.3), {})], .006)
maracas("8-11 maracas", [h for h in hits if h[0] < KI - .03], -26)
def drums(name, hits, d, z, dur=1.2, rate=1.):
    a = max(0, hits[0][0] - .05); cu = hc.Cue(bank, z - a); [cu.drum(p, t - a, g, dur, rate) for t, p, g in hits]; X = cu.done(True); X = lv(fade(X, .001, .1), d); lay(OR, a, X); ROWS.append((name, round(a, 2), round(z, 2), d))
drums("10-11 drum", [(t, hc.GIANT % "mf_1", .7) for t in drum] or [(Q["teeth10"], hc.GIANT % "mf_1", .7)], -24, KI + .3, .5)
t = Q["teeth10"]; orch("10 THE TEETH", t, t + 1.5, -15.5, [Z("vn", n, t, t + 1.2, .55, (1.5, .15), dict(att=.004, pan=p)) for n, p in (("F#5", -.4), ("G5", .4), ("C6", .2))] + [Z("vct", n, t, t + 1.2, .8, (1.5, .3), dict(att=.004)) for n in ("B1", "C2", "F#2")] + [Z("va", n, t, t + 1., .5, (1.4, .2), dict(att=.004)) for n in ("C#4", "D4")], .3)
drums("10 the teeth, drum", [(t, hc.BD % "fff_1", 1.)], -20, t + 1.5)
t = Q["bite11"]; orch("11 the last bite", t, KI, -18, [Z("vct", "C3", t, KI, .6, (.4, 1.4), {}), Z("va", "F#4", t, KI, .5, (.3, 1.5), dict(glide=2, pan=.3))], .003)
# ---- after the kick: for three seconds only thin music. A violin that nobody holds any more, single strings
a, z = KI + .12, S(12, .3); y3 = min(Q["yelp11"] + 3.1, ve("L15"))
orch("11 thin", a, z, -28, [Z("vno", "F#5", a, z, .6, (.25, .6), dict(att=.5, rel=.6, glide=-.35, pan=.2)), Z("va", "B3", y3 - .6, z, .35, (.15, 1.), dict(att=.9, pan=-.3)), Z("cb", "B1", at("L16") - .1, z, .75, (.4, 1.), dict(att=.4)), Z("vc", "C#3", word("L16", "dogs"), z, .4, (.4, 1.), dict(att=.2, pan=-.2))], .3, 6000, .2)
cuatro("11 broken apart", KI + .5, 1., [(b - KI - .5, n, 1.2, g) for b, n, g in ((KI + .55, "B4", .8), (KI + 1.5, "F#4", .55), (at("L15") + .9, "D5", .6), (ve("L15") + .12, "B3", .8), (at("L16") + 1.1, "F#4", .5), (ve("L16") + .1, "B3", .8))], -27, S(12, .2), .5)
# ---- 12 to 15: single notes with holes, a very thin bow behind them. 14: at "I can never put him down" everything becomes ONE held note
NV = at("L19"); hold = ve("L19") + .75; pt = [S(12, .15), S(12, 1.0), ve("L17") + .25, S(12, 4.1), S(13, .1), ve("L18") + .3, ve("L18") + 1.5, S(14, .05)]
cuatro("12-14 what is left of it", pt[0], 1., [(t - pt[0], n, 1.3, g) for t, n, g in zip(pt, ("F#4", "D5", "C#5", "B3", "F#4", "G4", "B4", "A4"), (.9, .8, .7, .9, .7, .8, .7, .7))], -26, NV + .1, .45)
orch("12-14 a thin bow", S(12, .1), NV + .1, -29, [Z("va", "D4", S(12, .1), S(13), .5, (.4, .8), dict(att=.8, pan=-.2)), Z("vc", "B2", S(12, .8), S(13), .4, (.3, .9), dict(att=.8, pan=.2)), Z("va", "C#4", S(13) - .1, NV + .1, .5, (.7, .6), dict(att=.4, pan=-.2)), Z("vc", "A#2", ve("L18") + .2, NV + .1, .4, (.3, .7), dict(att=.6, pan=.2))], .25, 5000, .15)
orch("14 ONE string", NV - .35, hold + .25, -29.5, [Z("vno", "F#5", NV - .35, hold + .25, .7, (.55, .8), dict(att=.35, rel=.35))], .25, 7000, .25)
orch("14-15 after it", hold, S(16, .2), -28, [Z("vno", "F#5", hold, S(15), .4, (.6, .4), dict(att=.2, rel=.4)), Z("cb", "G1", hold, S(15, .1), .8, (.4, 1.), dict(att=.5)), Z("cb", "F#1", S(15), S(16, .2), .8, (.9, .9), dict(att=.1)), Z("vc", "C#3", ve("L20") + .05, S(16, .2), .4, (.3, 1.1), dict(att=.3, pan=-.2)), Z("va", "G3", ve("L20") + .3, S(16, .2), .35, (.2, 1.1), dict(att=.5, pan=.25))], .25, 5000)
cuatro("15 who", Q["knock14"] + .75, 1., [(0, "B3", 1.5, .8), (ve("L20") + .15 - Q["knock14"] - .75, "D5", 1.2, .8), (ve("L20") + .95 - Q["knock14"] - .75, "C#5", 1.2, .6)], -27, S(16, .3), .45)
# ---- 16: a story told in the dark: the lullaby low on the cellos, in the minor, one slow drum
q16 = (E(16) - S(16)) / 12; a = S(16); MIN = {"C#5": "C#5", "E4": "E4"}
orch("16 low strings", a, S(17, .15), -23.5, [(i, n - (1 if (n + 0) % 12 == 9 and 0 else 0), *r) for i, n, *r in sing("vc", -2, a, q16, 0, 4, .8, pan=-.1)] + pads(a, q16, ("Bm", "Bm", "G", "Fs"), .5, ("cb", "vc", "vc")), .3, 4500, .06)
drums("16 one slow drum", [(a + 3 * q16 * b, hc.GIANT % "p_1" if os.path.exists(INST + "vsco/" + hc.GIANT % "p_1") else hc.BD % "mp_1", .8) for b in range(4)], -26, S(17), 1.6)
# ---- 17: the floor goes away
a, z = S(17), Q["see17"]; orch("17 it slides up", a, z + .05, -24.5, [Z("cb", "F#1", a, a + 1.2, .7, (.8, .3), dict(rel=.8)), Z("vct", "F#2", a, z, .45, (.4, 1.), dict(glide=5, pan=-.3)), Z("va", "C#4", a, z, .4, (.3, 1.1), dict(glide=6, pan=.3)), Z("vn", "F#4", a + .5, z, .4, (.15, 1.2), dict(glide=8, att=.6, pan=-.2)), Z("vn", "B4", a + 1.2, z, .35, (.1, 1.3), dict(glide=10, att=.6, pan=.35))], .05, 8000, .15)
a, z = z, S(18, .15); orch("17 wide and cold", a, z, -21.5, [Z("cb", "E1", a + .05, z, .7, (.6, 1.), dict(att=.2)), Z("vc", "B2", a, z, .4, (.8, .8), dict(att=.06, pan=-.3)), Z("va", "F#4", a, z, .4, (.9, .7), dict(att=.06, pan=.3)), Z("vn", "C#6", a, z, .4, (1., .55), dict(att=.05, pan=-.45)), Z("vn", "F#5", a, z, .4, (1., .6), dict(att=.05, pan=.45)), Z("vno", "B5", a + .7, z, .3, (.2, .9), dict(att=.8))], .2, 9000, .22)
orch("17 harp", a, a + 2.2, -27, [Z("hp", n, a + .07 * j, a + 2.2, .7, (1, 1), dict(pan=-.4 + .2 * j)) for j, n in enumerate(("E3", "B3", "F#4", "C#5", "F#5"))], .5)
# ---- 18: HUGE. It swells into the cut to B, gives way to the whistle in C, comes a second time under B2, sad more than evil, and goes nowhere
a, b, w, b2, z = S(18), FR(18, "B"), Q["whistle18"], FR(18, "B2"), S(19, .25)
orch("18 up his face", a, b, -21, [Z("cb", "E1", a, b, .8, (.4, 1.3), {}), Z("vct", "B2", a, b, .5, (.2, 1.4), dict(pan=-.2)), Z("va", "G3", a, b, .45, (.2, 1.4), dict(pan=.25)), Z("hn", "E2", a + .3, b, .5, (.1, 1.3), dict(att=.4)), Z("vn", "F#4", a + .4, b, .35, (.1, 1.5), dict(glide=5, pan=.3))], .02, 8000)
BIG = [("tu", "G1", .8), ("tb", "G2", .6), ("tb", "D3", .55), ("hn", "B2", .55), ("cb", "G1", .9), ("vc", "G2", .55), ("vc", "D3", .5), ("va", "B3", .5), ("va", "F#4", .45), ("vn", "D5", .5), ("vn", "F#5", .5), ("vn", "B5", .42)]
orch("18 ALL OF HIM", b, w + .05, -13.5, [Z(i, n, b, w + .05, g, (1.25, .55), dict(att=.03, rel=.25, pan=(-.35, .3, -.15, .15)[j % 4])) for j, (i, n, g) in enumerate(BIG)], .25, 9000, .12)
drums("18 drum", [(b, hc.BD % "fff_1", 1.), (b + .02, hc.GONG % "f", .5)], -20, b + 2.6, 2.4)
orch("18 room for the whistle", w - .05, b2 + .1, -31, [Z("cb", "G1", w - .05, b2 + .1, .8, (.7, .9), dict(att=.3)), Z("vc", "D2", w - .05, b2 + .1, .4, (.6, .9), dict(att=.3, pan=-.2))], .1, 420)
m = (b2 + z) / 2
SAD = [("cb", "E1", .9), ("tu", "E1", .5), ("hn", "B2", .5), ("vc", "E2", .5), ("vc", "B2", .5), ("va", "G3", .5), ("va", "D4", .45), ("vn", "F#4", .4)]; SA2 = [("cb", "C#2", .9), ("hn", "G2", .5), ("vc", "C#3", .5), ("vc", "G2", .5), ("va", "B3", .5), ("va", "E4", .45), ("vn", "G4", .4)]
orch("18 second swell, sad", b2, z, -15.5, [Z(i, n, b2, m + .3, g, (.45, 1.15), dict(att=.45, rel=.4, pan=(-.3, .3, 0)[j % 3])) for j, (i, n, g) in enumerate(SAD)] + [Z(i, n, m, z, g, (1.1, .16), dict(att=.35, rel=.5, pan=(-.3, .3, 0)[j % 3])) for j, (i, n, g) in enumerate(SA2)] + [Z("vn", "D5", b2 + .2, m, .5, (.5, 1.2), dict(att=.3, pan=.2)), Z("vn", "C#5", m, m + .9, .5, (1.1, .9), dict(att=.12, pan=.2)), Z("vn", "B4", m + .9, z, .5, (.95, .15), dict(att=.12, pan=.2))], .4, 7500, .15)
# ---- 19 to 21: the lullaby again, slow, half of it missing. Its D never comes; at the word "shirt" D sharp comes. No end: the lowest string stays, thinner, under the knock and the whistle
SHT = word("L26", "shirt"); a = S(19, .55); q19 = (SHT - a) / 21 if .42 < (SHT - a) / 21 < .85 else .62; gone = {2.5, 5, 7, 8.5, 13, 14, 16.5, 19}
left = [(t, n, k * 1.6, .95 if t % 3 == 0 else .8) for t, n, k in TUNE if t < 21 and t not in gone] + [(3 * i, c, 2.8, .5) for i, c in enumerate(("D3", "B2", "G2", "D3", "E3", "B2", "A2")) if i != 3]
cuatro("19-21 half of it is missing", a, q19, left, -24, SHT + .05, .3)
cuatro("21 the missing note, wrong", SHT, 1., [(0, "D#5", 3, 1.), (.02, "B3", 3, .5)], -22, SHT + 2.4, .45)
orch("19-21 a breath of strings", S(19, .1), SHT + .1, -30, [Z("vc", "D3", S(19, .1), S(20, .4), .5, (.4, .8), dict(att=.9, pan=-.2)), Z("cb", "B1", S(19, .8), S(20, .4), .6, (.4, .8), dict(att=.7)), Z("vc", "B2", S(20), ve("L25"), .5, (.7, .8), dict(att=.6, pan=-.2)), Z("cb", "G1", S(20), ve("L25"), .7, (.6, .9), dict(att=.6)), Z("va", "F#3", at("L25") + 1.2, S(21), .35, (.3, .9), dict(att=.9, pan=.25)), Z("cb", "E2", ve("L25") - .1, SHT + .1, .6, (.8, .8), dict(att=.4)), Z("vc", "G2", ve("L25") - .1, SHT + .1, .45, (.6, .9), dict(att=.5, pan=-.2)), Z("va", "C#4", S(21, .2), SHT + .1, .3, (.2, 1.), dict(att=.6, pan=.25))], .3, 4000, .1)
orch("21 it stays", SHT, END, -31, [Z("cb", "E2", SHT, END, .8, (.9, .55), dict(att=.1, rel=.02)), Z("vc", "D#3", SHT + .2, Q["tilt21"] - .3, .35, (.6, .3), dict(att=.4, rel=.8, pan=.2)), Z("vc", "B2", SHT + 1.2, END, .3, (.3, .5), dict(att=1., rel=.02, pan=-.2))], .02, 1500)
if __name__ == "__main__":
    M = CU + OR; np.save(W + "music.npy", M.astype(np.float32))
    for n, x in (("cuatro", CU), ("orchestra", OR)) if not os.environ.get("SLB_TIMING") else (): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libvorbis", "-q:a", "4", f"{HERE}/music-{n}.ogg"], input=np.clip(x, -1, 1).astype(np.float32).tobytes(), check=True)
    h = SR // 4; m = M[:len(M) // h * h].reshape(-1, h, 2); r = 20 * np.log10(np.sqrt((m ** 2).mean((1, 2))) + 1e-9); r2 = np.array([max(r[i], r[i + 1]) for i in range(len(r) - 1)]); print("music: thinnest half second", round(float(r2.min()), 1), "dBFS at", int(np.argmin(r2)) / 4, "s | windows under -60:", int((r2 < -60).sum()))
    print("  ".join(f"{n} {a}-{b} {d}" for n, a, b, d in ROWS)); print("beat 1-4", round(q, 3), "5", round(q5, 3), "6", round(q6, 3), "16", round(q16, 3), "19-21", round(q19, 3))
