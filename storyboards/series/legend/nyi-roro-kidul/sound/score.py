#!/usr/bin/env python3
# Nyi Roro Kidul: THE SCORE, from notes. Recorded instruments only, all CC0: no synth, no hum drone, no choir pad.
#   strings, solo violin (bowed close and plucked = THE THREAD), brass, drums, gong: VSCO 2 CE (CC0) https://github.com/sgossner/VSCO-2-CE
#   the metallophone (vibraphone, soft mallets), second gong, bowed cymbal (the glass wave): VCSL (CC0) https://github.com/sgossner/VCSL
#   get them: git clone --depth 1 <address> out/instruments/{vsco,vcsl} (a sparse checkout of the folders named below will do); needs numpy, scipy
#   nice -n 19 python3 storyboards/series/legend/nyi-roro-kidul/sound/score.py [out/instruments]
# -> sound/{orch,string,pulse,metal}.ogg + score.json. EVERY position comes from timing.json; then run ../rk-mix.mjs.
# HER TUNE (our own, five notes: D G E-flat D, low A; no court piece quoted): wave 1 = 3 notes (with her name), wave 2 = 5 notes a third lower over low strings,
# 22 = the 5 notes very far and sweet, 26 = the whole of it at half speed with low brass and the big gong. A gong on the first beat of every wave.
import importlib.util, json, os, subprocess, sys, warnings
import numpy as np
from scipy.signal import butter, sosfiltfilt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py"); hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi
TJ = json.load(open(HERE + "/../timing.json")); SH = {s["shot"]: s for s in TJ["shots"]}; END = TJ["end"]; Q = TJ["cues"]; LN = TJ["lines"]; ST = Q["still"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
INS = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT + "/out/instruments"
V = hc.V2 + "Idiophones/Struck Idiophones/"
hc.INST = {
    "vcs": ("Strings/Cello Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "vc": ("Strings/Cello Section/trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "cbs": ("Strings/Solo Contrabass/SusVib", r"_([A-G]#?\d)_(v\d)", "v1", "v3", 12), "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "vns": ("Strings/Violin Section/susVib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0), "vpz": ("Strings/Solo Violin/Pizz", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "tuba": ("Brass/Tuba/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "tbn": ("Brass/Tenor Trombone/sus", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12), "horn": ("Brass/F Horn/sus", r"_sus_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vib": (V + "Vibraphone/Soft Mallets", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12)}
hc.PLUCK = {"cbp", "vpz", "vib"}
bank = hc.Bank(INS + "/vsco")
GONG1 = V + "Gong 1/gong_%s.wav"; BOWC = V + "Suspended Cymbal 1/susCymb1_bow_%d.wav"

N = int(round(END * SR)); STEMS = {k: np.zeros((N, 2)) for k in ("orch", "string", "pulse", "metal")}; ROWS = []
def lay(stem, t0, x):
    o = STEMS[stem]; i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: o[i:i + n] += x[:n]
def lvl(x, db): w = int(.4 * SR); m = np.pad(x.mean(1), w); return x * 10 ** (db / 20) / (np.sqrt(np.convolve(m * m, np.ones(w) / w, "same").max()) + 1e-12)
class Seg:
    """one passage from t0; stop = everything damped there; db = level of its loudest 400 ms; pres = more bow and wood (400-3200 Hz), so that low notes are heard on a phone"""
    def __init__(s, name, t0, db, stop, damp=.05, stem="orch", pres=0.):
        s.name, s.t0, s.db, s.stop, s.damp, s.stem, s.pres = name, t0, db, min(stop, END), damp, stem, pres; s.c = hc.Cue(bank, max(.1, s.stop - t0))
    def note(s, inst, n, t, dur, g=.5, **k):
        u = max(0, t - s.t0)
        if u < s.c.sec - .02 and dur > .02: s.c.note(inst, n, u, dur, g=g, **k)
    def drum(s, p, t, g=.8, **k):
        if t - s.t0 < s.c.sec - .02: s.c.drum(p, max(0, t - s.t0), g, **k)
    def end(s):
        x = s.c.done(True)[:int(max(0, s.stop - s.t0) * SR)]
        if not len(x): return
        k = min(len(x), int(s.damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        if s.pres: x = x + s.pres * sosfiltfilt(butter(1, [400, 3200], "band", fs=SR, output="sos"), x, axis=0)
        lay(s.stem, s.t0, lvl(x, s.db)); ROWS.append((s.name, round(s.t0, 3), round(s.stop, 3), s.db))
def front(x):                                                     # where a struck or plucked note is heard to begin: its first steep rise
    y = sosfiltfilt(butter(2, 200, "high", fs=SR, output="sos"), x[:int(.2 * SR)].mean(1)); e = np.sqrt(np.convolve(y * y, np.ones(132) / 132, "full")[131:len(y) + 131]); g = e[176:] - e[:-176]; k = int(np.argmax(g > .5 * g.max())); return (k + int(np.argmax(g[k:k + 176])) + 176) / SR
def one(inst, n, sec, loud=True, att=.001, q=None):               # one plucked or struck note, alone, as recorded
    c = hc.Cue(bank, sec); c.note(inst, n, 0, sec, g=.8, att=att, rel=min(.4, sec / 3), loud=loud); return c.done(True)
def place(name, stem, t, x, db, stop=None, damp=.008):            # its front falls on t
    t0 = t - front(x); x = x[:int(max(0, min(stop or END, END) - t0) * SR)]
    if len(x) < 200: return
    x = x.copy(); k = min(len(x), int(damp * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]; lay(stem, t0, lvl(x, db)); ROWS.append((name, round(t, 3), round(t0 + len(x) / SR, 3), db))

# ---- HER MUSIC
TUNE = ["D4", "G4", "D#4", "D4", "A3"]
def metal(name, times, db, up=0, ring=3.2, stop=None):            # the metallophone: notes left to ring
    for k, t in enumerate(times): place(f"{name} {k + 1}", "metal", t, one("vib", midi(TUNE[k % 5]) + up, ring, loud=False, att=.002), db - (1 if k else 0), stop=stop, damp=.03)
def gong(name, t, db, stop, hard="f", ring=7.):                  # two recorded gongs as one stroke, its front on t
    c = hc.Cue(bank, ring); c.drum(hc.GONG % hard, 0, .9, dur=ring, fade=1.); c.drum(GONG1 % ("fff" if hard == "f" else "mf"), 0, .6, dur=ring, fade=1.); x = c.done(True)
    x = x + .5 * sosfiltfilt(butter(1, [400, 3200], "band", fs=SR, output="sos"), x, axis=0); place(name, "metal", t, x, db, stop=stop, damp=.03)
def drumhit(name, t, stop, db, low=(), brass=()):
    s = Seg(name, t - .012, db, stop, damp=.03, stem="pulse", pres=1.2); s.drum(hc.BD % "fff_1", t - .012, 1., dur=1.6, fade=.3); s.drum(hc.GIANT % "ff_1", t - .012, .8, dur=1.6, rate=.72, fade=.3); L = stop - t
    for n in low: s.note("cbs", n, t - .012, L, g=.7, swell=(1.4, .4), att=.004, rel=.05, loud=True, pan=.15); s.note("vc", midi(n) + 12, t - .012, L, g=.5, swell=(1.3, .3), att=.004, rel=.05, loud=True, pan=-.2)
    for k, n in enumerate(brass): s.note("tuba" if midi(n) < 40 else "tbn", n, t - .012, L, g=.65, swell=(1.3, .5), att=.01, rel=.1, loud=True, pan=(-.25, .25, .05)[k % 3])
    s.end()
def pulse(name, a, b, bpm, db, n="D2", heavy=0., gap=None):
    s = Seg(name, a - .01, db, b, damp=.008, stem="pulse", pres=1.6); t = a; q = 60 / bpm; k = 0
    while t < b - .1:
        if not (gap and gap[0] - .05 <= t < gap[1]):
            s.drum(hc.BD % ("f_1" if heavy > .5 else "mp_1"), t - .008, .7 if k % 2 == 0 or heavy < .5 else .5, dur=.8, fade=.3); s.drum(hc.GIANT % "ff_1", t - .008, .1 + .35 * heavy, dur=.5, rate=.82, fade=.2); s.note("cbp", n, t, min(q, .9), g=.6, att=.001, rel=.15, loud=heavy > .3)
        t += q; k += 1
    s.end()

# ==== 1: 0.00 the wave is the mix's. After the sea is back: low strings and one gong under the storyteller
a = ST[0][1] + .48
s = Seg("1 low strings", a, -23, S(2, .05), damp=.3, pres=1.4); s.note("cbs", "D2", a, S(2) - a + .05, g=.7, swell=(.5, 1.1), att=.25, rel=.3, loud=True); s.note("vcs", "D#3", a + .15, S(2) - a, g=.35, swell=(.3, 1.1), att=.4, rel=.3, pan=-.25); s.note("vcs", "A2", a, S(2) - a, g=.4, swell=(.5, 1), att=.3, rel=.3, pan=.25); s.end()
gong("1 one gong", a, -22, Q["pull3"], hard="mf", ring=4.)
# ==== 2: a low pulse (her breath is the mix's).  3: hair3 ropes; gong + 3 notes with her name; pull3 HIT ONE
pulse("2 low pulse", S(2, .1), Q["hair3"] - .05, 84, -27)
w = LN["L03"]["words"]; nyi, roro, kid = w[0][1], w[1][1], w[2][1]
gong("3 gong with her name", nyi, -21, Q["pull3"] - .02, hard="mf", ring=3.); metal("3 her name", (nyi, roro + .1, kid + .25), -20, stop=Q["pull3"] + 1.4)
a, z = Q["hair3"], Q["pull3"] - .02; s = Seg("3 low strings creep", a, -25, z, damp=.01, pres=1.4); s.note("vc", "D2", a, z - a, g=.6, swell=(.2, 1.3), glide=1, att=.3, rel=.006, loud=True); s.note("vc", "D#2", a + .4, z - a - .4, g=.45, swell=(.1, 1.2), att=.4, rel=.006, pan=.3); s.end()
drumhit("3 HIT ONE", Q["pull3"], min(Q["pull3"] + 1.5, S(4)), -10, low=("D2",))
# ==== 4: pulse 120; it stops for a breath when the hands meet; 5: still, then HIT TWO
pulse("4 pulse 120", S(4, .08), ST[1][0], 120, -20, heavy=.4, gap=(Q["catch4"], Q["catch4"] + .7))
a, z = Q["run4"][0], Q["catch4"]; s = Seg("4 strings run", a, -26, z, damp=.008, pres=1.4); s.note("vc", "D3", a, z - a, g=.55, swell=(.2, 1.3), glide=2, att=.2, rel=.006, loud=True, pan=-.3); s.note("vas", "D#4", a, z - a, g=.35, swell=(.1, 1.2), glide=2, att=.3, rel=.006, pan=.3); s.end()
drumhit("5 HIT TWO", Q["break5"], min(Q["break5"] + 1.15, S(6) - .02), -8, low=("C#2",), brass=("C#2",))
# ==== 6: NO MUSIC.  7: warm: one soft low string, one metallophone note
a, z = S(7, .25), E(7, .1); s = Seg("7 one warm string", a, -28, z, damp=.5, pres=1.); s.note("vcs", "G2", a, z - a, g=.6, swell=(.5, .9), att=.7, rel=.6); s.end()
place("7 one note", "metal", S(7, .55), one("vib", "D4", 3., loud=False, att=.003), -27, stop=S(8, .3), damp=.3)
# ==== 8: one low bowed note that turns sour when the fingers close
a, b, z = S(8, .05), Q["close8"], E(8, -.02); s = Seg("8 sour", a, -22, z, damp=.1, pres=1.5); s.note("vcs", "D2", a, z - a, g=.55, swell=(.3, 1.1), att=.3, rel=.1, loud=True); s.note("vas", "A3", a + .1, b - a, g=.4, swell=(.4, 1), att=.3, rel=.1, pan=.25)
s.note("vas", "A3", b, z - b, g=.55, swell=(.9, 1.2), glide=-.7, att=.06, rel=.1, pan=-.25); s.note("vas", "G#3", b + .1, z - b - .1, g=.4, swell=(.3, 1.2), att=.25, rel=.1, pan=.25); s.end()
# ==== THE THREAD: one string.  hem9 and lift10 and see25: the same clear plucked note
CLEAR = "E5"
def pl(name, t, n, db, sec=2.4, stop=None, loud=True): place(name, "string", t, one("vpz", n, sec, loud=loud), db, stop=stop, damp=.02)
pl("9 the thread, first", Q["hem9"], CLEAR, -15, stop=Q["lift10"])
pl("10 again", Q["lift10"], CLEAR, -17, stop=Q["hide10"])
a, z = Q["lift10"] + .25, Q["hide10"]; s = Seg("10 a question", a, -28, z, damp=.05, pres=.7); s.note("vns", "A4", a, z - a, g=.45, swell=(.3, 1), att=.5, rel=.05, pan=-.3); s.note("vas", "D#4", a + .1, z - a - .1, g=.4, swell=(.3, 1), att=.5, rel=.05, pan=.3); s.end()
# ==== 11: drips only; one very low gong under the green shirt
gong("11 the green shirt", Q["shirt11"], -26, S(11, SH[11]["framings"][3][1] - S(11)), hard="p", ring=3.)
# ==== 12: low strings grow; at point12 they stop
a, z = Q["wrists12"] + .1, Q["point12"]; s = Seg("12 strings grow", a, -18, z, damp=.008, pres=1.6); s.note("cbs", "D2", a, z - a, g=.65, swell=(.15, 1.4), att=.25, rel=.006, loud=True); s.note("vcs", "A2", a + .2, z - a - .2, g=.5, swell=(.1, 1.4), att=.3, rel=.006, loud=True, pan=-.3); s.note("vc", "D#3", a + .6, z - a - .6, g=.45, swell=(.1, 1.3), att=.3, rel=.006, loud=True, pan=.3); s.end()
# ==== 13: the glass wave stands up: bowed cymbal, no crash.  step13: one high string, then all stops (still)
a, z = Q["rise13"], Q["step13"]; s = Seg("13 glass", a, -19, z + .1, damp=.1, stem="metal", pres=.3); s.drum(BOWC % 13, a, .8, dur=z - a + .1, rate=.82, swell=(.15, 1.2), fade=.1, pan=-.3); s.drum(BOWC % 20, a + .5, .6, dur=z - a - .4, rate=.7, swell=(.1, 1.2), fade=.1, pan=.3); s.drum(BOWC % 7, a + 1.3, .5, dur=z - a - 1.2, rate=1.1, swell=(.1, 1.1), fade=.1); s.end()
a, z = Q["step13"], ST[2][0]; s = Seg("13 one high string", a, -22, z, damp=.008, stem="string", pres=.3); s.note("vno", "A#6", a, z - a, g=.6, swell=(.8, 1.2), att=.05, rel=.006, loud=True); s.end()
# ==== 14: THE SECOND WAVE: gong, the five notes a third lower, low strings under it; aside14 one deep gong
u = ST[2][1]; drumhit("14 the wave", Q["under14"], Q["under14"] + 1.6, -10, low=("A#1",), brass=("A#1",))
gong("14 gong of the second wave", u, -18, ST[2][1] + 6, hard="f", ring=4.)
step = min(.55, (Q["bite15"] - Q["under14"]) / 4.2); metal("14 five notes", [Q["under14"] + .15 + step * k for k in range(5)], -17, up=-3, stop=Q["stitch15"][0] + 2.)
a, z = Q["under14"] + .1, Q["bite15"] + .3; s = Seg("14 low strings", a, -20, z, damp=.3, pres=1.4); s.note("cbs", "B1", a, z - a, g=.7, swell=(1, .8), att=.1, rel=.3, loud=True); s.note("vcs", "B2", a, z - a, g=.45, swell=(.6, 1), att=.3, rel=.3, pan=-.25); s.note("vcs", "F#2", a + .2, z - a - .2, g=.4, swell=(.6, 1), att=.3, rel=.3, pan=.25); s.end()
gong("14 they step aside", Q["aside14"], -17, Q["bite15"] + 1.2, hard="mf", ring=3.)
# ==== 15: drums 140.  Each stitch pops: the string a quarter tone higher.  16: tear16 higher, nearly unbearable.  17: SNAP
a, z = Q["stitch15"]; K = max(4, int(round((z - a) / .5))); POPS = [round(a + (z - a) * k / K, 3) for k in range(K)]
B = midi("E5") - 2
for k, t in enumerate(POPS):
    x = one("vpz", "E5", .6); r = 2 ** ((.5 * k - 2) / 12); n = int(len(x) / r); x = np.stack([np.interp(np.arange(n) * r, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); place(f"15 stitch {k + 1}", "string", t, x, -17 + 3 * k / K, stop=t + .55)
pulse("15 drums 140", Q["stitch15"][0], Q["snap17"], 140, -18, heavy=.7)
top = B + .5 * K
a, t0, t1, z = Q["sea16"], Q["tear16"][0], Q["tear16"][1], Q["snap17"]
s = Seg("16 the string, rising", a, -21, t0, damp=.05, stem="string", pres=.4); s.note("vno", top, a, t0 - a, g=.5, swell=(.3, 1.1), glide=1.5, att=.1, rel=.05, loud=True); s.end()
s = Seg("16 the string, unbearable", t0, -15, z, damp=.004, stem="string", pres=.8); L = z - t0
s.note("vno", top + 1.5, t0, L, g=.6, swell=(.7, 1.4), glide=6, att=.04, rel=.004, loud=True, pan=-.1); s.note("vno", top + 2.5, t0 + .25, L - .25, g=.45, swell=(.4, 1.4), glide=5.6, att=.1, rel=.004, loud=True, pan=.2); s.note("vns", top - 4.5, t0, L, g=.35, swell=(.2, 1.3), glide=4, att=.15, rel=.004, loud=True); s.end()
a, z = Q["sea16"], Q["snap17"]; s = Seg("16 low strings", a, -18, z, damp=.004, pres=1.5); s.note("cbs", "D2", a, z - a, g=.65, swell=(.3, 1.3), att=.2, rel=.004, loud=True); s.note("vc", "D#2", a, z - a, g=.55, swell=(.2, 1.3), att=.3, rel=.004, loud=True, pan=.2); s.note("vc", "A2", a + .4, z - a - .4, g=.5, swell=(.2, 1.3), glide=2, att=.3, rel=.004, loud=True, pan=-.2); s.end()
pl("17 the string snaps", Q["snap17"], top + 7 - 12, -8, sec=.12, stop=Q["snap17"] + .1); pl("17 the low end of it", Q["snap17"], "A3", -9, sec=.12, stop=Q["snap17"] + .1)
drumhit("17 HIT THREE", Q["snap17"], Q["snap17"] + .12, -9)
# one bright major chord (we won), cut by the cough
a, z = Q["sink17"] + .25, min(Q["cough17"], Q["sink17"] + 1.35, Q["turn17"]); s = Seg("17 we won", a, -18, z, damp=.015, pres=.9)
for inst, n, g, p in (("cbs", "D2", .5, 0), ("vcs", "A2", .45, -.2), ("vas", "D4", .5, .2), ("vns", "F#4", .55, -.35), ("vns", "A4", .5, .35), ("vns", "D5", .4, 0)): s.note(inst, n, a, z - a, g=g, swell=(.7, 1.2), att=.12, rel=.015, loud=True, pan=p)
s.end()
# ==== 18: no music.  19: one low cello, very quiet
a, z = S(19, .4), S(20, -.05); h = a + .55 * (z - a)
s = Seg("19 one low cello", a, -27, z, damp=.3, pres=1.4); s.note("vcs", "D2", a, h - a + .1, g=.6, swell=(.4, 1), att=.6, rel=.3); s.note("vcs", "C2", h, z - h, g=.6, swell=(.9, .5), att=.25, rel=.4); s.end()
# ==== 20: NO MUSIC; four soft plucks, falling, as her fingers close
for k, (t, n) in enumerate(zip(Q["close20"], ("E5", "D5", "A#4", "A4"))): pl(f"20 finger {k + 1}", t, n, -22 - .7 * k, sec=1.6, stop=t + 1.4, loud=False)
# ==== 22: one warm low string; the five notes very far, sweet
a, z = Q["hug22"] + .1, S(23, .1); s = Seg("22 warm low string", a, -27, z, damp=.4, pres=1.); s.note("vcs", "G2", a, z - a, g=.6, swell=(.6, 1), att=.6, rel=.5); s.note("vcs", "D3", a + .3, z - a - .3, g=.3, swell=(.4, 1), att=.8, rel=.5, pan=.25); s.end()
step = (z - a - .5) / 5; x0 = len(ROWS)
FAR = [a + .25 + step * k for k in range(5)]
for k, t in enumerate(FAR):
    x = one("vib", midi(TUNE[k]) + 12, 1.8, loud=False, att=.004); x = sosfiltfilt(butter(2, [300, 2600], "band", fs=SR, output="sos"), x, axis=0); d = int(.11 * SR); y = np.pad(x, ((0, 3 * d), (0, 0)))
    for j, g in ((1, .5), (2, .3), (3, .18)): y[j * d:j * d + len(x)] += g * x[:, ::-1]
    place(f"22 far away {k + 1}", "metal", t, y, -30, stop=S(23, .9), damp=.3)
# ==== 24: still; the third wave never breaks: a gong and low strings as the sea opens, gone before she sees.  25: NO MUSIC; see25 the same clear note
gong("24 the third wave", Q["open24"], -16, Q["see25"] - .2, hard="f", ring=5.)
a, z = Q["open24"], Q["lift24"] + .25; s = Seg("24 the breath of the sea", a, -21, z, damp=.6, pres=1.4); s.note("cbs", "D1", a, z - a, g=.7, swell=(.5, 1.2), att=.4, rel=.5, loud=True); s.note("cbs", "A1", a, z - a, g=.45, swell=(.3, 1.2), att=.6, rel=.5, pan=.2); s.note("tuba", "D2", a + .2, z - a - .2, g=.3, swell=(.2, 1), att=.6, rel=.5); s.end()
pl("25 the same note, on her", Q["see25"], CLEAR, -15, stop=Q["wave26"])
# ==== 26: gong, low brass and her whole tune at half speed; after L26 the string alone, held under the last picture; the gong rings to the end
w26, ve = Q["wave26"], LN["L26"]["voEnd"]
gong("26 the last gong", w26, -13, END, hard="f", ring=END - w26 + .5)
step = min(1.0, (END - .5 - w26) / 4.6); times = [w26 + .02 + step * k for k in range(5)]
metal("26 her tune, whole", times, -16, ring=3.)
a = w26; brz = min(END - .3, ve + .5)
s = Seg("26 low brass", a, -17, brz, damp=.5, pres=1.)
for k, t in enumerate(times):
    d = min(step + .1, brz - t)
    if d > .15: s.note("tbn", midi(TUNE[k]) - 12, t, d, g=.55, swell=(.8, 1), att=.08, rel=.15, loud=True, pan=.15); s.note("tuba", midi(TUNE[k]) - 24, t, d, g=.5, swell=(.8, 1), att=.08, rel=.15, loud=True, pan=-.15)
s.note("cbs", "D1", a, brz - a, g=.6, swell=(.6, 1.1), att=.2, rel=.4, loud=True); s.note("horn", "A2", a + .1, brz - a - .1, g=.3, swell=(.3, 1), att=.5, rel=.4); s.end()
a = min(ve + .05, END - .8); s = Seg("26 the string alone", a, -20, END, damp=.01, stem="string", pres=.4); s.note("vno", CLEAR, a, END - a, g=.6, swell=(.6, 1.1), att=.12, rel=.01, loud=False); s.end()

scale = {}
for k, x in STEMS.items():
    scale[k] = float(min(1., .9 / (np.abs(x).max() + 1e-9)))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libvorbis", "-q:a", "3", f"{HERE}/{k}.ogg"], input=(x * scale[k]).astype(np.float32).tobytes(), check=True)
json.dump(dict(end=END, cues=Q, scale=scale, pops=POPS, rows=ROWS), open(HERE + "/score.json", "w"))
print(len(ROWS), "passages and notes; stitches", POPS)
