#!/usr/bin/env python3
# Until one o'clock (Lady Midday): THE SCORE. Recorded instruments only (VSCO 2 CE + VCSL, CC0), no synth, no hum: every held note has a new bow.
# THE FIDDLE IS HIS TALKING: a raw close solo fiddle (solo violin, detached, open-string double stops) plays fast even notes exactly over the voiced
# intervals of the boy's lines and is cut dead (<= 30 ms) wherever he stops; its character follows his state (see STYLE).
# The WARM TUNE (own notes, D major, 3/4, 8 bars) is the village dance (5 B-7), comes far away (8), a hum (9), once slow and wrong (17 B), full orchestra (22), a viola-pizzicato
# music box (26). Clone the instruments first (how: tools/sound/horror-cues.py header):  out/instruments/vsco (VSCO-2-CE) and out/instruments/vcsl (sparse: Tubular Bells 1).
#   python3 storyboards/series/legend/lady-midday/sound/score.py [out/instruments]
# -> sound/score.ogg (music), sound/fiddle.ogg (his talking), sound/score.json (scales, MOMENTS, fiddle spans, segments).
# EVERY position comes from timing.json (shots, framings, words, voiced intervals, events); nothing is a typed board time. MOMENTS = what the mix reads.
import importlib.util, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; EV = TJ["events"]; LN = TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def FR(n, k, s=0.0): return next(f[1] for f in SH[n]["framings"] if f[0] == k) + s
def W(i, word, s=0.0): return next(w[1] for w in LN[i]["words"] if w[0].lower().startswith(word.lower())) + s
def WE(i, word, s=0.0): return next(w[2] for w in LN[i]["words"] if w[0].lower().startswith(word.lower())) + s
def VE(i, s=0.0): return LN[i]["voEnd"] + s
def V(i): return LN[i]["voiced"]

hc.INST.update({
    "fid": ("Strings/Solo Violin/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "fva": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "fvt": ("Strings/Solo Violin/Trem", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 0), "fvp": ("Strings/Solo Violin/Pizz", r"_([A-G]#?\d)_(p|f)_RR1", "p", "f", 0),
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12), "czp": ("Strings/Cello Section/pizzT", r"_([A-G]#?\d)_(v\d)_RR1", "v1", "v2", 12),
    "vap": ("Strings/Viola Section/pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "vnp": ("Strings/Violin Section/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12), "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "ob": ("Woodwinds/Oboe/Sus", r"_Sus_([A-G]#?\d)_(v\d)_Main", "v1", "v3", 12), "cl": ("Woodwinds/Clarinet/susLong", r"_susLong_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "bsn": ("Woodwinds/Bassoon/sus", r"_([A-G]#?\d)_(v\d)_1", "v1", "v2", 12),
    "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "hns": ("Brass/F Horn/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "tbs": ("Brass/Tenor Trombone/stac", r"_stac_([A-G]#?\d)_(v\d)_rr1", "v2", "v4", 12), "tus": ("Brass/Tuba/stac", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "trp": ("Brass/Trumpet/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v3", 12)})
hc.PLUCK |= {"fid", "fvp", "cbp", "czp", "vap", "vnp", "spa", "hns", "tbs", "tus", "tub"}
USE = ["vln", "vla", "vc", "cb", "vcs", "cbs", "spc", "fid", "fva", "fvt", "fvp", "cbp", "czp", "vap", "vnp", "spa", "vas", "vns", "ob", "cl", "bsn", "horn", "tbn", "tuba", "hns", "tbs", "tus", "trp", "tub"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")
if "tub" in hc.INST and "tub" not in bank.notes: raise SystemExit("tubular bells missing: sparse-clone VCSL Idiophones/Struck Idiophones/Tubular Bells 1 into out/instruments/vcsl")

seed = [57]
def rnd():
    seed[0] = (seed[0] * 16807) % 2147483647; return seed[0] / 2147483647 * 2 - 1
STEMS = {"score": np.zeros((int((END + 4) * SR), 2)), "fiddle": np.zeros((int((END + 4) * SR), 2))}
ROWS, FIDDLE = [], []
def lpf(x, f): return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x, axis=0)
class Seg:
    """one passage: t0 on the board; stop = everything damped there (dead); db = level of its loudest 400 ms; fix = a fixed trim instead (fiddle);
    dry = no room round it; lp = low-pass (far, wet)"""
    def __init__(s, name, t0, length, db, stop=None, damp=.05, stem="score", fix=None, dry=False, lp=None):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.fix, s.dry, s.lp = name, t0, db, stop, damp, stem, fix, dry, lp; s.c = hc.Cue(bank, (stop - t0) if stop else length)
    def note(s, inst, n, t, dur, g=.5, hum=True, **k):
        u = max(0, t - s.t0 + (.012 * rnd() if hum else 0))
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g * (1 + .1 * rnd() if hum else 1), **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        if s.dry:
            x = s.c.x[:int(s.c.sec * SR)].copy(); k = int((.006 if s.stop else .3) * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
        else: x = s.c.done(bool(s.stop))
        if s.lp: x = lpf(x, s.lp)
        if s.stop:
            x = x[:int((s.stop - s.t0) * SR)]; k = min(len(x), int(s.damp * SR)); x[-k:] *= (np.linspace(1, 0, k) ** 2)[:, None]
        if s.fix is None:
            w = int(.4 * SR); e = np.convolve((x ** 2).mean(1), np.ones(w) / w, "same"); x = x * 10 ** (s.db / 20) / (np.sqrt(e.max()) + 1e-12)
        else: x = x * 10 ** (s.fix / 20)
        o = STEMS[s.stem]; i = int(s.t0 * SR); n = min(len(x), len(o) - i); o[i:i + n] += x[:n]; ROWS.append((s.name, s.t0, s.stop or s.t0 + len(x) / SR, s.db if s.fix is None else s.fix))
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k
def bows(s, inst, n, a, b, step=.8, g=.4, lo=.45, bend=0., **k):
    """one note held from a to b, but never a hold: a new bow every `step` seconds, each swells; bend = semitones over the whole length"""
    m = up(n, 0); t = a
    while t < b - .08:
        d = min(step * (1 + .12 * rnd()), b - t); u, v = (t - a) / (b - a), (t + d - a) / (b - a)
        s.note(inst, m + bend * u, t, d + (.06 if t + d < b - .08 else 0), g=g, swell=(lo, 1.1), glide=bend * (v - u), hum=False, **{"att": .09, "rel": .09, **k}); t += d

# ---- THE WARM TUNE: 8 bars of 3 (note, beats), D major, and what lies under each bar. The 4th note is the one that goes a semitone wrong in 17 B.
TUNE = [[("D5", 1), ("F#5", .5), ("A5", .5), ("F#5", 1)], [("E5", 1), ("G5", .5), ("B5", .5), ("G5", 1)], [("F#5", 1), ("A5", .5), ("B5", .5), ("A5", 1)], [("F#5", 2), ("E5", 1)],
        [("D5", 1), ("F#5", .5), ("A5", .5), ("D6", 1)], [("B5", 1), ("G5", .5), ("E5", .5), ("G5", 1)], [("A5", 1), ("F#5", .5), ("E5", .5), ("F#5", 1)], [("D5", 3)]]
ROOTS = [("D2", "A2"), ("A1", "E2"), ("D2", "A2"), ("A1", "A2"), ("D2", "A2"), ("G1", "D2"), ("A1", "E2"), ("D2", "A2")]
CHORD = [["D3", "A3", "D4", "F#4"], ["G3", "B3", "E4", "G4"], ["D3", "A3", "F#4", "A4"], ["A3", "C#4", "E4"], ["D3", "A3", "D4", "F#4"], ["G3", "B3", "D4", "G4"], ["A3", "C#4", "E4", "A4"], ["D3", "A3", "D4", "F#4", "A4"]]
def bar_times(t0, qs): return [t0 + sum(3 * q for q in qs[:i]) for i in range(len(qs))]
def tune(play, t0, qs, bars=range(8), wrong=False):
    """play(note_name_or_midi, t, dur_seconds, bar, k, beats) for every melody note; qs = seconds per beat of every bar"""
    bt = bar_times(t0, qs)
    for b in bars:
        t = bt[b]; k = 0
        for n, ln in TUNE[b]:
            m = midi(n) - (1 if wrong and b == 0 and k == 3 else 0)
            play(m, t, ln * qs[b], b, k, ln); t += ln * qs[b]; k += 1
    return bt

# ---- MOMENTS the mix shares (all from timing.json)
M = dict(hats=[S(4, .25 + .28 * i) for i in range(7)], gust8=S(8, 1.2), hum9=S(9, .1))

# ==== THE FIDDLE (his talking). STYLE: q = seconds per note, lo/hi = range in the D scale below, dbl = every n-th note gets an open fifth, fix = trim dB, loud = velocity layer
DSC = [midi(n) for n in ["G3", "A3", "B3", "C4", "D4", "E4", "F#4", "G4", "A4", "B4", "C5", "D5", "E5", "F#5", "G5", "A5", "B5"]]
def walk(a, b, st, i0=None):
    """deterministic note walk over DSC inside [lo,hi]; leaps from the table"""
    pass
STYLE = {"breath": dict(q=.105, lo=4, hi=14, dbl=4, fix=-3, loud=True, leap=[1, 1, -1, 2, -2, 1, -1, 3, -3, 1]),
         "thin": dict(q=.15, lo=10, hi=16, dbl=0, fix=-9, loud=False, leap=[1, -1, 1, 2, -1, -2, 1]),
         "wet": dict(q=.17, lo=0, hi=7, dbl=3, fix=-5, loud=False, leap=[-1, 1, -1, -2, 1, -1, 2, -1], bend=-.5, lp=1800, inst="spa"),
         "dry": dict(q=.088, lo=3, hi=12, dbl=0, fix=-1, loud=True, leap=[0, 0, 1, 0, -1, 2, 0, -2], hp=1500),
         "leap": dict(q=.1, lo=2, hi=16, dbl=2, fix=-1, loud=True, leap=[5, -4, 6, -5, 3, -6, 4, -3]),
         "stutter": dict(q=.12, lo=7, hi=13, dbl=0, fix=-5, loud=False, leap=[1, -1, 2, -2, 1])}
def fiddle(name, a, b, style, state=None):
    if b - a < .05: return
    P = STYLE[style]; s = Seg(name, a, 0, 0, stop=b, damp=.02, stem="fiddle", fix=P["fix"], dry=True, lp=P.get("lp")); t, i = a, 0
    idx = P["lo"] + (P["hi"] - P["lo"]) // 2 + int(2 * rnd()); inst = P.get("inst", "fid")
    while t < b - .03:
        idx = min(P["hi"], max(P["lo"], idx + P["leap"][(i + int(abs(rnd()) * 4)) % len(P["leap"])]))
        if idx in (P["lo"], P["hi"]) and i % 3 == 0: idx = (P["lo"] + P["hi"]) // 2
        m = DSC[idx]; d = min(P["q"] * 1.15, b - t)
        s.note(inst, m, t, d, g=.8, hum=False, att=.002, rel=.03, loud=P["loud"], glide=P.get("bend", 0))
        if P["dbl"] and i % P["dbl"] == 0: s.note("spa", m - 7 if m - 7 >= 55 else m - 5, t, d, g=.45, hum=False, att=.002, rel=.03, loud=P["loud"])   # open fifth below
        t += P["q"]; i += 1
    s.end(); FIDDLE.append((name, round(a, 3), round(b, 3), style))
def talk(i, style, m=0.0):
    for k, (a, b) in enumerate(V(i)): fiddle(f"{i} {style} {k}", a, b, style)

# 1-2: breathless. 1 B breaks at "she cuts" for .35 s (the blade), runs on, stops with "roots"
stop1 = FR(1, "B", .1); fiddle("1 A", 0.0, stop1, "breath"); fiddle("1 B -> 2", stop1 + .35, V("L02")[0][1], "breath"); fiddle("2 A", V("L02")[1][0], V("L02")[1][1], "breath")
talk("L10", "thin"); talk("L11", "wet"); talk("L13", "dry")
# 14: dragged, every note as long as his vowel (one bowed note per word, sliding down), no spiccato
for k, (a, b) in enumerate(V("L14")):
    ws = [w for w in LN["L14"]["words"] if a - .01 <= w[1] < b]
    s = Seg(f"L14 drag {k}", a, 0, 0, stop=b, damp=.02, stem="fiddle", fix=-4, dry=True)
    for j, w in enumerate(ws):
        n = ["A4", "G4", "E4", "D4", "C#4"][min(4, j + 2 * k)]
        s.note("fva", n, w[1], (w[2] if j < len(ws) - 1 else b) - w[1] + .03, g=.8, hum=False, att=.07, rel=.05, glide=-1.4, swell=(1.0, .8))
        s.note("spa", up(n, -7), w[1], (w[2] if j < len(ws) - 1 else b) - w[1] + .03, g=.2, hum=False, att=.07, rel=.05)
    s.end(); FIDDLE.append((f"L14 drag {k}", round(a, 3), round(b, 3), "drag"))
talk("L15", "stutter"); talk("L16", "leap")
# 18: slower and slower until one note per word; "to stay" = the last note
a18, b18 = V("L20")[0]; s = Seg("L20 slower", a18, 0, 0, stop=b18, damp=.02, stem="fiddle", fix=-4, dry=True); t, q, i = a18, .085, 0
while t < b18 - .04:
    n = ["A4", "B4", "A4", "G4", "F#4", "E4"][i % 6]; s.note("fid", n, t, min(q * 1.2, b18 - t), g=.8, hum=False, att=.002, rel=.03, loud=False); t += q; q *= 1.42; i += 1
s.end(); FIDDLE.append(("L20 slower 0", round(a18, 3), round(b18, 3), "slower"))
a2, b2 = V("L20")[1]; s = Seg("L20 last", a2, 0, 0, stop=b2, damp=.02, stem="fiddle", fix=-4, dry=True)
s.note("fid", "E4", a2, .1, g=.7, hum=False, att=.002, rel=.03); s.note("fva", "D4", W("L20", "stay"), b2 - W("L20", "stay"), g=.8, hum=False, att=.05, rel=.03, glide=-.6, swell=(1, .7)); s.note("spa", "G3", W("L20", "stay"), b2 - W("L20", "stay"), g=.25, hum=False, att=.05, rel=.03)
s.end(); FIDDLE.append(("L20 last 1", round(a2, 3), round(b2, 3), "last"))

# ==== THE REST OF THE SCORE
# 3: low strings, a new bow every .7 s, moving up with the camera; a distant high harmonic on the shadow
a, b = S(3), E(3) + .1
s = Seg("3 rising bows", a, 0, -19, stop=b, damp=.3)
for k, n in enumerate(["D2", "Eb2", "E2", "F2", "F#2", "G2"]):
    t0 = a + k * (b - a) / 6; d = (b - a) / 6 + .08
    s.note("vcs", n, t0, d, g=.5 + .06 * k, swell=(.5, 1.1), glide=.6, att=.09, rel=.09, loud=k > 2, hum=False); s.note("cbs", up(n, -12), t0, d, g=.4, swell=(.5, 1.1), att=.1, rel=.09, hum=False)
s.end()
s = Seg("3 high harmonic", FR(3, "B"), 3.0, -33); s.note("fva", "A6", s.t0, 2.9, g=.8, hum=False, swell=(.05, 1), att=.6, rel=1.2); s.end()
# 4: one cello pizzicato per hat; the last (the empty loop) is missing
s = Seg("4 pizz per hat", M["hats"][0], 0, -19, stop=E(4), damp=.3)
for i, t in enumerate(M["hats"]): s.note("czp", ["D2", "A1", "D2", "E2", "D2", "F2", "D2"][i], t, 1.2, g=.75 + .03 * i, att=.002, rel=.4, loud=i > 3, hum=False); s.note("cbp", up(["D2", "A1", "D2", "E2", "D2", "F2", "D2"][i], -12), t, .9, g=.5, att=.002, rel=.3, hum=False)
s.end()
# 5 B-7 A: THE WARM TUNE, a village dance. 8 bars: 5 in 5 B + 6 + 7 A, 3 faster with the runners. Fiddle + bagpipe (oboe chanter, clarinet drone fifth that re-breathes every bar)
t0 = FR(5, "B"); qs = [(S(7) - t0) / 15] * 5 + [(FR(7, "B") - S(7)) / 9] * 3; stop = FR(7, "B"); BT = bar_times(t0, qs)
M["tune_bars"] = BT
s = Seg("5B-7A warm tune", t0, 0, -19, stop=stop, damp=.05)
def play(m, t, d, b, k, ln):
    s.note("fva", m, t, d * .95 + .05, g=.62, hum=False, att=.03, rel=.06, swell=(1, .9)); s.note("fid", m, t, min(d, .3), g=.4, hum=False, att=.002, rel=.04)
    s.note("ob", m, t, d * .9, g=.22, att=.04, rel=.06, hum=False)
tune(play, t0, qs)
for b in range(8):
    ta, d = BT[b], 3 * qs[b]
    for n in ("D3", "A3"): s.note("cl", n, ta + .05 if b else ta, d - .12, g=.3, swell=(.7, 1.0), att=.07, rel=.07, hum=False)       # the drone fifth, re-breathed every bar
    s.note("czp", ROOTS[b][0], ta, .8, g=.6, att=.002, rel=.3, hum=False)
    for j in (1, 2):
        for n in CHORD[b][:3]: s.note("vap", up(n, 0), ta + j * qs[b], .3, g=.2, att=.002, rel=.1, hum=False)
s.end()
# 7 B thin: bar 1 and 2 high and alone, slow (a fiddle without anyone to play to); 8: the tune goes on far away, very small
s = Seg("7B thin", FR(7, "B"), 0, -26, stop=S(8), damp=.2); q = (S(8) - FR(7, "B")) / 6
def play(m, t, d, b, k, ln): s.note("fva", m + 12 if m < 78 else m, t, d + .1, g=.6, hum=False, att=.06, rel=.1, swell=(.6, 1.0))
tune(play, FR(7, "B"), [q, q], bars=[0, 1]); s.end()
s = Seg("8 tune far away", S(8), 0, -31, stop=S(9) + .05, damp=.3, lp=1700); q = (S(9) - S(8)) / 6
def play(m, t, d, b, k, ln): s.note("fva", m, t, d + .1, g=.6, hum=False, att=.04, rel=.12, swell=(.8, 1.0)); s.note("ob", m, t, d, g=.2, hum=False, att=.04)
tune(play, S(8), [q, q], bars=[0, 1]); s.end()
s = Seg("8 low note that does not belong", M["gust8"], 0, -19, stop=S(9) + .25, damp=.25); bows(s, "vcs", "Eb2", M["gust8"], S(9) + .25, step=.7, g=.6, lo=.3); s.end()
# 9 A: only his humming, the first bar of the tune low on a closed viola, cut with the crickets
s = Seg("9A hum", M["hum9"], 0, -27, stop=EV["cricketsStop"], damp=.025); qh = (EV["cricketsStop"] - M["hum9"]) / 3.2
def play(m, t, d, b, k, ln): s.note("vas", m - 12, t, d * .98, g=.6, hum=False, att=.1, rel=.06, swell=(.7, 1))
tune(play, M["hum9"], [qh], bars=[0]); s.end()
# 9 B: silence, then one double bass pizzicato per event: shadow, blade, hoof
for nm, t, n in [("shadow", EV["shadow9"][0], "D1"), ("blade", EV["shadow9"][1], "Eb1"), ("hoof", EV["hoof9"], "D1")]:
    s = Seg("9B bass " + nm, t, 1.6, -19 if nm != "hoof" else -16); s.note("cbp", n, t, 1.4, g=1., att=.001, rel=.5, loud=True, hum=False); s.note("czp", up(n, 12), t + .004, .9, g=.4, att=.001, rel=.3, hum=False); s.end()
# 10: THE ORCHESTRA ONCE: brass, low strings, timpani, one chord with a semitone in it, 1.1 s, cut dead; then her bowing down = nothing; a very low bowed bass figure from "Only flax"
t = EV["hit10"]; stop = t + 1.1; s = Seg("10 THE ORCHESTRA", t, 0, -12.5, stop=stop, damp=.025)
s.drum(hc.BD % "fff_1", t, 1.0, dur=1.2); s.drum(hc.GIANT % "ff_1", t, .8, dur=1.2); s.drum(hc.TIMP % (2, "v4"), t, .8, dur=1.2)
for n in ["D2", "A2", "D3"]: s.note("vc", n, t, 1.1, g=.9, swell=(1.4, .7), att=.004, rel=.02, loud=True, hum=False)
for n in ["D1", "A1"]: s.note("cb", n, t, 1.1, g=.8, swell=(1.4, .7), att=.004, rel=.02, loud=True, hum=False)
for n in ["F4", "F#4", "A4", "D5"]: s.note("vla", n, t, 1.1, g=.5, swell=(1.4, .6), att=.004, rel=.02, loud=True, hum=False)
for i, n in [("tuba", "D2"), ("tbn", "D3"), ("tbn", "F3"), ("tbn", "F#3"), ("horn", "A3"), ("horn", "D4"), ("trp", "A4")]: s.note(i, n, t, 1.1, g=.85, att=.004, rel=.02, loud=True, hum=False)
s.end()
a = W("L09", "Only"); b = S(11)
s = Seg("10 low bowed figure", a, 0, -20, stop=b, damp=.3)
fig = ["D1", "Eb1", "D1", "C#1", "D1"]; n = len(fig); st = (b - a) / n
for k, nn in enumerate(fig): s.note("cbs", up(nn, 12), a + k * st, st + .1, g=.8, swell=(.4, 1.1), att=.2, rel=.2, hum=False); s.note("vcs", up(nn, 12), a + k * st, st + .1, g=.4, swell=(.4, 1.1), att=.2, rel=.2, hum=False)
s.end()
# 12 A: a cello under water, slow slides down (not under her "And then?"); 13: bowed scratches in the rhythm of the nails
a, b = S(12), W("L12", "And", -.04); s = Seg("12 cello under water", a, 0, -20, stop=b, damp=.05, lp=1500)
bows(s, "vcs", "A2", a, b, step=1.0, g=.7, lo=.5, bend=-3.5); bows(s, "cbs", "A1", a, b, step=1.1, g=.5, lo=.5, bend=-3.5); s.end()
strokes = [(W("L13", "break"), W("L13", "And")), (W("L13", "through"), VE("L13", .3))]
s = Seg("13 scratches in the rhythm of the nails", strokes[0][0], 0, -23, stop=strokes[1][1], damp=.04)
for (a, b), base in zip(strokes, (0, 1)):
    t, i = a, 0
    while t < b - .05:
        s.note("spc", ["D3", "Eb3", "D3", "C#3"][i % 4], t, .05, g=.5 + .1 * (i % 2) + .02 * i, att=.001, rel=.02, loud=True, hum=False); s.note("spa", up(["D3", "Eb3", "D3", "C#3"][i % 4], 24), t, .04, g=.3, att=.001, rel=.02, hum=False); t += .125; i += 1
s.end()
# 14 B: the knot, one low plucked string
t = EV["knot14"]; s = Seg("14 knot", t, 1.8, -17); s.note("cbp", "D1", t, 1.6, g=1., att=.001, rel=.5, loud=True, hum=False); s.note("czp", "D2", t + .003, 1.2, g=.6, att=.001, rel=.4, hum=False); s.end()
# 17 B: THE WARM TUNE again, slow, solo fiddle, its 4th note a semitone wrong; the bagpipe fifth breaks off in the middle; at the push on the eyes a high cluster grows from nothing
t0 = FR(17, "B"); q = .5; stop = VE("L18"); brk = W("L18", "look", .05)
s = Seg("17B warm tune, wrong", t0, 0, -23, stop=stop, damp=.03)
def play(m, t, d, b, k, ln): s.note("fva", m, t, d + .08, g=.7, hum=False, att=.06, rel=.08, swell=(.8, 1.0))
tune(play, t0, [q, q], bars=[0, 1], wrong=True); s.end()
s = Seg("17B bagpipe fifth breaks off", t0, 0, -29, stop=brk, damp=.012)
for n in ("D3", "A3"): s.note("cl", n, t0, brk - t0, g=.5, swell=(.8, 1.0), att=.1, rel=.02, hum=False, glide=-.7)
s.end()
a = FR(17, "B", 3.0); b = W("L19", "And", -.05); s = Seg("17B cluster grows", a, 0, -17, stop=b, damp=.02)
for j, (i, n) in enumerate([("vns", "E5"), ("vns", "F5"), ("vla", "B4"), ("vln", "C6"), ("vns", "A5")]): s.note(i, n, a + .08 * j, b - a - .08 * j, g=.5, swell=(.02, 1.6), glide=.6, att=.4, rel=.006, loud=True, hum=False, pan=(j - 2) * .3)
s.end()
# 19: ONE long cello bow stroke that dies over the whole shot, a second a semitone beside it; ends before ev.snap19
a, b = S(19), EV["snap19"] - .05; s = Seg("19 one bow", a, 0, -19, stop=b, damp=.1)
s.note("vcs", "D2", a, b - a, g=.9, swell=(1.0, .04), att=.35, rel=.1, hum=False); s.note("vcs", "Eb2", a + .5, b - a - .5, g=.6, swell=(.9, .03), att=.5, rel=.1, hum=False); s.end()
# 22: FULL ORCHESTRA, warm, the tune in brass and strings, bells; bars 5-8; cut dead at 23 .0
t0 = S(22); stop = S(23); qa = .2; qs = [0, 0, 0, 0, qa, qa, qa, (stop - t0 - 9 * qa) / 3]; s = Seg("22 FULL ORCHESTRA", t0, 0, -14.5, stop=stop, damp=.012); BT = bar_times(t0, qs)
def play(m, t, d, b, k, ln):
    bb = b - 4 if b >= 4 else b
    s.note("vns", m, t, d + .1, g=.8, att=.02, rel=.08, loud=True, hum=False, swell=(.9, 1.1)); s.note("trp", m - 12, t, d, g=.55, att=.02, rel=.06, loud=True, hum=False); s.note("horn", m - 12, t, d + .1, g=.7, att=.03, rel=.08, loud=True, hum=False)
    s.note("tub", m + 12 if m < 84 else m, t, 1.4, g=.6, att=.002, rel=.5, hum=False)
tune(play, t0, qs, bars=[4, 5, 6, 7])
for k, b in enumerate([4, 5, 6, 7]):
    ta, d = BT[b], 3 * qs[b]; d = d + (.2 if k == 3 else .05)
    for n in CHORD[b]: s.note("horn" if midi(n) > 55 else "vcs", n, ta, d, g=.5, att=.03, rel=.08, loud=True, hum=False, swell=(.9, 1.05))
    s.note("tuba", up(ROOTS[b][0], 0), ta, d, g=.8, att=.02, rel=.08, loud=True, hum=False); s.note("cbs", up(ROOTS[b][0], -12), ta, d, g=.7, att=.02, rel=.08, hum=False); s.note("vcs", ROOTS[b][0], ta, d, g=.8, att=.02, rel=.08, loud=True, hum=False)
    s.drum(hc.TIMP % (2, "v4"), ta, .8, dur=1.0); s.drum(hc.BD % "ff_1", ta, .4, dur=.8)
    if k < 3:
        for j in (1, 2): s.drum(hc.TIMP % (2, "v3"), ta + j * qs[b], .35, dur=.5)
s.end()
# 24: very low strings enter at "half past twelve" with one step down; stop at the cut
a = W("L23", "half"); s = Seg("24 low strings, one step down", a, 0, -21, stop=S(25) - .1, damp=.35)
s.note("cbs", "D1", a, .95, g=.9, swell=(.4, 1.1), att=.25, rel=.1, hum=False); s.note("vcs", "D2", a, .95, g=.5, swell=(.4, 1.1), att=.25, rel=.1, hum=False)
s.note("cbs", "C#1", a + .9, S(25) - .1 - a - .9, g=.9, swell=(1.0, .5), att=.15, rel=.3, hum=False); s.note("vcs", "C#2", a + .9, S(25) - .1 - a - .9, g=.5, swell=(1.0, .5), att=.15, rel=.3, hum=False)
s.end()
# 26: the little one's tune, tiny, innocent, a viola and a violin pizzicato (a music box that is not one); bars 1-4
t0 = S(26, .25); q = (S(27) - .25 - t0) / 12; s = Seg("26 tiny tune", t0, 0, -26, stop=S(27) + .3, damp=.3)
def play(m, t, d, b, k, ln): s.note("vap", m + 12, t, 1.0, g=.8, att=.001, rel=.4, hum=False); s.note("vnp", m + 12, t + .004, .7, g=.3, att=.001, rel=.3, hum=False)
tune(play, t0, [q] * 4, bars=[0, 1, 2, 3]); s.end()
# 27: one trembling fiddle note (tremolo sul ponticello), a semitone up at the beam, cut at the snap
a = S(27, .1); b = EV["snap27"]; s = Seg("27 trembling note", a, 0, -21, stop=b, damp=.012)
s.note("fvt", "E5", a, EV["beam27"] - a, g=.8, swell=(.1, .9), att=.5, rel=.01, hum=False, loud=True); s.note("fvt", "F5", EV["beam27"], b - EV["beam27"] + .2, g=.9, swell=(.9, 1.3), att=.12, rel=.01, hum=False, loud=True); s.end()
# 29 C: low brass swell in slow steps under the straw; all stops at the cut
a, b = EV["turn29"][0], S(30); s = Seg("29C low brass steps", a, 0, -19.5, stop=b, damp=.04); st = (b - a) / 4
for k, n in enumerate(["D2", "E2", "F2", "F#2"]):
    s.note("tuba", n, a + k * st, st * .95, g=.5 + .15 * k, swell=(.3 + .1 * k, 1.1), att=.3, rel=.1, loud=k > 1, hum=False); s.note("tbn", up(n, 12), a + k * st, st * .95, g=.4 + .1 * k, swell=(.3, 1.1), att=.3, rel=.1, loud=k > 1, hum=False)
s.end()
# 30: one low bowed bass note swells from ev.shadow30[0]; cut dead on the last frame
a = EV["shadow30"][0]; s = Seg("30 bass note", a, 0, -17, stop=END, damp=.012)
s.note("cbs", "D1", a, END - a, g=1., swell=(.05, 1.3), att=.9, rel=.01, hum=False, loud=True); s.note("vcs", "D2", a + .1, END - a, g=.5, swell=(.05, 1.4), att=1.0, rel=.01, hum=False, loud=True); s.end()

SC = {}
for k, o in STEMS.items():
    o = o[:int(END * SR)]; g = min(1.0, .89 / np.abs(o).max()); SC[k] = round(float(g), 4); tmp = f"{ROOT}/out/a1/{k}.wav"; os.makedirs(os.path.dirname(tmp), exist_ok=True); wavfile.write(tmp, SR, (o * g).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/{k}.ogg"], check=True)
json.dump({"scale": SC, "moments": {k: [round(z, 3) for z in v] if isinstance(v, list) else round(v, 3) for k, v in M.items()}, "fiddle": FIDDLE, "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS]}, open(HERE + "/score.json", "w"), indent=0)
for r in ROWS: print(f"{r[0]:40s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", SC, "fiddle spans", len(FIDDLE))
