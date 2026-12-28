#!/usr/bin/env python3
# The Green Ribbon: THE SCORE. Recorded instruments only (VSCO 2 CE + VCSL, both CC0, plus shelf music-box tine): no synth, no hum, no drone.
#   python3 storyboards/series/legend/green-ribbon/sound/score.py [out/instruments]
#   (git clone --depth 1 sgossner/VSCO-2-CE -> vsco; sgossner/VCSL -> vcsl; needs numpy + scipy + ffmpeg)
# -> sound/score.ogg + sound/score.json. Every position comes from timing.json (marks, words, shots); nothing here is a typed board time.
import importlib.util, json, os, re, subprocess, sys, zlib
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

# ---------------- THE WALTZ (original, 3/4, F major with borrowed Bbm in bar 6, 8 bars, ~84 BPM base)
# Readable table: each bar is (chord_name, [(note, length_in_quarters), ...]). All four appearances play from this one table.
WALTZ_BPM = 84.0
WALTZ = [
    ("F",   [("A4", 1.5), ("C5", 0.5), ("F5", 1.0)]),
    ("C",   [("E5", 1.5), ("D5", 0.5), ("C5", 1.0)]),
    ("Bb",  [("D5", 1.5), ("C5", 0.5), ("Bb4", 1.0)]),
    ("C",   [("C5", 2.0), ("G4", 1.0)]),
    ("F",   [("A4", 1.5), ("C5", 0.5), ("F5", 1.0)]),
    ("Bbm", [("F5", 1.5), ("Eb5", 0.5), ("Db5", 1.0)]),   # borrowed minor iv
    ("C",   [("C5", 1.0), ("Bb4", 1.0), ("G4", 1.0)]),
    ("F",   [("F4", 3.0)]),                                # omitted at the end of 25-26
]
CHORDS = {
    "F":   ("F2",  ["C4", "F4", "A4"]),
    "C":   ("C2",  ["C4", "E4", "G4"]),
    "Bb":  ("Bb1", ["D4", "F4", "Bb4"]),
    "Bbm": ("Bb1", ["Db4", "F4", "Bb4"]),
}

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(HERE + "/../../../../..")
spec = importlib.util.spec_from_file_location("hc", ROOT + "/tools/sound/horror-cues.py")
hc = importlib.util.module_from_spec(spec); spec.loader.exec_module(hc)
SR, midi = hc.SR, hc.midi

TJ = json.load(open(HERE + "/../timing.json", encoding="utf-8"))
SH = {s["shot"]: s for s in TJ["shots"]}
END, M, LN = TJ["end"], TJ["marks"], TJ["lines"]
S = lambda n, s=0.0: SH[n]["t0"] + s
E = lambda n, s=0.0: SH[n]["t1"] + s
def mk(k, i=0, s=0.0):
    v = M[k]
    return (v[i] if isinstance(v, list) else v) + s
def word_t(lid, w, end=False, which=0):
    clean = lambda s: re.sub(r"[^a-z']", "", s.lower())
    hits = [x for x in LN[lid]["words"] if clean(x[0]) == clean(w)]
    if hits:
        item = hits[min(which, len(hits) - 1)]
        return item[2] if end else item[1]
    return LN[lid]["voEnd"] if end else LN[lid]["at"]

V2 = "../vcsl/"
hc.INST.update({
    "cbp": ("Strings/Solo Contrabass/Pizz", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v3", 12),
    "spa": ("Strings/Viola Section/spic", r"_([A-G]#?\d)_(v\d)_rr1", "v1", "v2", 12),
    "vas": ("Strings/Viola Section/susvib", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "vno": ("Strings/Solo Violin/Arco Vib", r"_([A-G]#?\d)_(p|f)", "p", "f", 0),
    "vtr": ("Strings/Solo Violin/Trem", r"_([A-G]#?\d)_(v\d)", "v1", "v2", 12),
    "glk": (V2 + "Idiophones/Struck Idiophones/Glockenspiel", r"glock_(?:soft|medium)_([A-G]#?\d)_()", "", "", 12),
})
hc.PLUCK |= {"cbp", "spa", "glk", "box"}
USE = ["vc", "cb", "vla", "vcs", "cbs", "spc", "harp", "cbp", "spa", "vas", "vno", "vtr", "glk"]
hc.INST = {k: hc.INST[k] for k in USE}
bank = hc.Bank((sys.argv[1] if len(sys.argv) > 1 else ROOT + "/out/instruments") + "/vsco")

# Music box tine: one real pitched note (670 Hz = midi 76.28) from the shelf, paired with soft/medium glockenspiel
hc.INST["box"] = ("", "", "", "", 0)
bank.notes["box"] = [(76.28, "", "box")]
mb_raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", ROOT + "/assets/sfx/real/music-box-notes/music-box-notes-01.ogg",
     "-af", "highpass=f=400", "-ac", "1", "-ar", "44100", "-f", "f32le", "-"],
    capture_output=True, check=True,
).stdout
mb_x = np.frombuffer(mb_raw, np.float32).astype(float)
mb_x = mb_x[int(np.argmax(np.abs(mb_x) > 0.1 * np.abs(mb_x).max())):]
bank.mem["box"] = (SR, np.stack([mb_x, mb_x], 1) / (np.abs(mb_x).max() + 1e-12) * 0.6)

class Rnd:
    """Deterministic seeded stream per cue key (fixed seed, no wall clock)."""
    def __init__(s, key): s.x = zlib.crc32(key.encode()) % 2147483646 + 1
    def __call__(s): s.x = (s.x * 16807) % 2147483647; return s.x / 2147483647 * 2 - 1

OUT, ROWS = np.zeros(int((END + 4) * SR)), []
up = lambda n, k: (midi(n) if isinstance(n, str) else n) + k

def lay(name, x, t0, db, stop=None, damp=0.05, lp=0, hp=0, fi=0.0):
    if lp: x = sosfilt(butter(3, lp, "low", fs=SR, output="sos"), x)
    if hp: x = sosfilt(butter(2, hp, "high", fs=SR, output="sos"), x)
    w = min(len(x), int(0.4 * SR))
    e = np.convolve(x * x, np.ones(max(1, w)) / max(1, w), "same")
    x = x * 10 ** (db / 20) / (np.sqrt(e.max()) + 1e-12)
    if stop is not None:
        cut_n = max(0, int(round((stop - t0) * SR)))
        x = x[:cut_n].copy()
        k = min(len(x), max(1, int(damp * SR)))
        if len(x) >= k: x[len(x) - k:] *= np.linspace(1, 0, k) ** 2
    if fi and len(x) > 1:
        k = min(len(x), int(fi * SR))
        x[:k] *= np.linspace(0, 1, k)
    i = int(round(t0 * SR)); n = min(len(x), len(OUT) - i)
    if n > 0 and i >= 0:
        OUT[i:i + n] += x[:n]
        ROWS.append((name, t0, t0 + n / SR, db))

def one(name, t0, length, db, notes, dead=True, **k):
    if length <= 0.04: return
    c = hc.Cue(bank, length)
    for n in notes:
        if n[0] == "drum":
            if 0 <= n[2] < length - 0.01: c.drum(n[1], n[2], n[3], **n[4])
        else:
            if 0 <= n[2] < length - 0.01 and n[3] > 0.02: c.note(n[0], n[1], n[2], n[3], **n[4])
    lay(name, c.done(dead).mean(1), t0, db, **k)

def bows(inst, n, a, b, step=0.85, g=0.45, lo=0.45, hi=1.05, bend=0.0, **k):
    """Re-bowed sustained line from offset a to b so it breathes instead of droning."""
    m, t, out, i = up(n, 0), a, [], 0
    span = max(0.05, b - a)
    while t < b - 0.06:
        d = min(step * (1 + 0.1 * ((i * 7) % 5 - 2) / 2), b - t)
        u, v = (t - a) / span, (t + d - a) / span
        out.append((inst, m + bend * u, t, d + (0.06 if t + d < b - 0.06 else 0),
                    dict(g=g, swell=(lo, hi), glide=bend * (v - u), **{"att": 0.09, "rel": 0.09, **k})))
        t += d; i += 1
    return out

def play_waltz(name, t0, q, bar0=0, nbars=8, db=-18.0, stop=None, damp=0.04,
               wrong_last=0, full=False, lose_bar=None, omit_last=False, lp=0, hp=0, key="waltz", pick=None):
    """Render any excerpt of WALTZ from the single table above."""
    r = Rnd(key)
    idx = pick or list(range(bar0, bar0 + nbars))
    bars = [WALTZ[i] for i in idx]
    total_q = sum(sum(d for _, d in notes) for _, notes in bars)
    length = (stop - t0 + 0.35) if stop is not None else (total_q * q + 1.8)
    notes = []
    t_bar = 0.0
    for bi, (ch_name, bar_notes) in enumerate(bars):
        abs_b = idx[bi]
        is_last_bar = (bi == len(bars) - 1)
        if omit_last and is_last_bar:
            break
        bass, triad = CHORDS[ch_name]
        # Music-box inner waltz pulse (very light on beats 2 & 3; drops out in lose_bar)
        if lose_bar is None or abs_b < lose_bar:
            for beat, deg in [(1.0, 0), (2.0, 1)]:
                jt = max(0.0, t_bar + beat * q + 0.012 * r())
                g_ac = (0.20 if full else 0.16) * (1.0 + 0.08 * r())
                notes.append(("glk", up(triad[deg], 12), jt, 0.28, dict(g=g_ac, att=0.002, rel=0.09)))
        # Full lush arrangement in 25-26: warm solo violin + low strings through bar 6, fading on bar 7 beat 1
        if full and (lose_bar is None or abs_b < lose_bar):
            bd = 3.0 * q
            warm = 1.0 + 0.14 * min(bi, 5) / 5.0
            notes.append(("cbs", bass, t_bar, bd + 0.08, dict(g=0.38 * warm, swell=(0.7, 0.9), att=0.14, rel=0.18)))
            notes.append(("vcs", up(bass, 12), t_bar, bd + 0.08, dict(g=0.46 * warm, swell=(0.75, 1.0), att=0.12, rel=0.18)))
            for j, cn in enumerate(triad):
                notes.append(("vas", cn, t_bar + 0.02 * j, bd + 0.06,
                              dict(g=(0.24 if j else 0.28) * warm, swell=(0.65, 1.0), att=0.16, rel=0.20)))
            if bi >= 1:
                notes.append(("harp", up(bass, 12), t_bar, 1.1, dict(g=0.22, att=0.002, rel=0.35)))
                notes.append(("harp", triad[1], t_bar + q, 0.9, dict(g=0.16, att=0.002, rel=0.30)))
                notes.append(("harp", triad[2], t_bar + 2 * q, 0.9, dict(g=0.16, att=0.002, rel=0.30)))
        # Melody notes (music box = glk + pitched shelf tine; plus warm solo violin in full mode)
        bt = 0.0
        for ni, (pitch, dur_q) in enumerate(bar_notes):
            is_last_note = is_last_bar and (ni == len(bar_notes) - 1)
            shift = wrong_last if is_last_note else 0
            # Tiny uneven clockwork (+-12 ms, seeded); slight wind-down stretch in lose_bar
            slow = (0.04 * ni) if (lose_bar is not None and abs_b >= lose_bar) else 0.0
            nt = max(0.0, t_bar + bt * q + slow + 0.012 * r())
            nd = dur_q * q
            thin_scale = [0.75, 0.52, 0.34][min(ni, 2)] if (lose_bar is not None and abs_b >= lose_bar) else 1.0
            g_mb = (0.62 if full else 0.78) * thin_scale * (1.0 + 0.08 * r())
            # Glockenspiel (very short release) + real music-box tine an octave up (C5..F6 sweet spot)
            notes.append(("glk", up(pitch, 12 + shift), nt, min(0.55, nd + 0.12),
                          dict(g=g_mb * 0.75, att=0.001, rel=0.08)))
            notes.append(("box", up(pitch, 12 + shift), nt, min(0.95, nd + 0.28),
                          dict(g=g_mb * 0.65, att=0.001, rel=0.14)))
            if full:
                if lose_bar is None or abs_b < lose_bar:
                    v_g = (0.55 + 0.22 * (bi / 5.0)) * (1.05 if ch_name == "Bbm" else 1.0)
                    notes.append(("vno", up(pitch, shift), nt, nd + 0.07,
                                  dict(g=v_g, swell=(0.72, 1.08) if dur_q >= 1.5 else (0.95, 0.85), att=0.06, rel=0.12)))
                elif abs_b == lose_bar and ni == 0:
                    # Solo violin sighs out on the first note of "I let you believe it", leaving bare music box
                    notes.append(("vno", up(pitch, shift), nt, nd * 0.85,
                                  dict(g=0.35, swell=(0.7, 0.08), att=0.05, rel=0.16)))
            bt += dur_q
        t_bar += 3.0 * q
    one(name, t0, length, db, notes, dead=bool(stop), stop=stop, damp=damp, lp=lp, hp=hp)

# ================ CUES BY SHOT ================
Q0 = 60.0 / WALTZ_BPM   # 0.7143 s

# Shot 1-3: low cello swells with each pull in 1, holds quietly through 2, goes on thinner in 3
p1a, p1b, w3 = mk("pull", 0), mk("pull", 1), mk("wake3")
n1 = [
    ("vcs", "F2", 0.0, max(0.3, p1b - p1a + 0.15), dict(g=0.65, swell=(0.25, 1.05), att=0.14, rel=0.16)),
    ("cbs", "F1", 0.05, max(0.3, p1b - p1a), dict(g=0.30, swell=(0.2, 0.85), att=0.18, rel=0.18)),
    ("vcs", "F2", p1b - p1a, max(0.4, w3 - p1b + 0.12), dict(g=0.72, swell=(0.35, 1.1), att=0.12, rel=0.14)),
    ("cbs", "F1", p1b - p1a + 0.04, max(0.3, w3 - p1b), dict(g=0.34, swell=(0.25, 0.9), att=0.16, rel=0.16)),
]
one("1-2 cello pulls", p1a, w3 - p1a + 0.25, -20.5, n1, stop=w3 + 0.15, damp=0.12)
one("3 cello thinner", w3, E(3) - w3, -24.5,
    bows("vcs", "F2", 0.0, E(3) - w3, step=0.95, g=0.45, lo=0.55, hi=0.25), stop=E(3), damp=0.25, hp=140)

# Shot 4: dry room, drip only (no music)

# Shot 5: one cold violin note, no vibrato, dies on "it"
t5_0, t5_1 = mk("smileout5"), word_t("L04", "it", end=True)
one("5 cold violin", t5_0, t5_1 - t5_0 + 0.1, -24.0,
    [("vno", "E5", 0.0, t5_1 - t5_0, dict(g=0.55, swell=(0.85, 0.06), att=0.08, rel=0.10, loud=False))],
    stop=t5_1, damp=0.05, hp=450, lp=4800)

# Shot 6-7: THE WALTZ (bars 1-4, thin, far) -> breaks off in the middle of bar 4 at loose7
a6, loose7 = S(6, 0.05), mk("loose7")
play_waltz("6-7 waltz thin", a6, Q0, bar0=0, nbars=4, db=-23.5, stop=loose7, damp=0.012, lp=3600, hp=380, key="waltz6")

# Shot 8: lid + heart + plates + silk (no music)

# Shot 9: cello alone, slow steps of notes
a9, b9 = S(9, 0.08), E(9, -0.05)
steps9 = ["F2", "Eb2", "Db2", "C2"]
st9 = (b9 - a9) / len(steps9)
n9 = [("vcs", p, i * st9, st9 + 0.08, dict(g=0.62 - 0.04 * i, swell=(0.55, 1.0), att=0.12, rel=0.14))
      for i, p in enumerate(steps9)]
one("9 cello steps", a9, b9 - a9 + 0.15, -21.5, n9, stop=b9, damp=0.10)

# Shot 10: THE WALTZ (two bars, last note a half step wrong: C5 -> B4)
a10, b10 = S(10, 0.15), E(10, -0.05)
q10 = min(Q0, (E(10, -0.45) - a10) / 5.2)
play_waltz("10 waltz wrong", a10, q10, bar0=0, nbars=2, db=-22.5, stop=b10, damp=0.08,
           wrong_last=-1, lp=4200, hp=350, key="waltz10")

# Shot 11: a string slides down with the head, stops dead on catch11 click
a11, b11 = mk("shake11"), mk("catch11")
n11 = [
    ("vas", "A4", 0.0, b11 - a11, dict(g=0.58, swell=(0.5, 1.05), glide=-7.0, att=0.12, rel=0.02)),
    ("vno", "A4", 0.08, b11 - a11 - 0.08, dict(g=0.32, swell=(0.35, 0.9), glide=-7.0, att=0.14, rel=0.02)),
]
one("11 slide down", a11, b11 - a11 + 0.05, -22.5, n11, stop=b11, damp=0.012)

# Shot 12: low strings begin to climb from lift12
a12, b12 = mk("lift12"), E(12)
n12 = [
    ("cbs", "F1", 0.0, b12 - a12, dict(g=0.48, swell=(0.2, 1.05), glide=3.0, att=0.22, rel=0.10)),
    ("vcs", "F2", 0.1, b12 - a12 - 0.1, dict(g=0.55, swell=(0.15, 1.1), glide=3.0, att=0.25, rel=0.10)),
]
one("12 low climb", a12, b12 - a12 + 0.1, -22.0, n12, stop=b12, damp=0.08)

# Shot 13: cold high tremolo at behind13
a13, b13 = mk("behind13"), E(13)
n13 = [
    ("vtr", "F#5", 0.0, b13 - a13, dict(g=0.55, swell=(0.35, 1.1), att=0.10, rel=0.08)),
    ("vtr", "G5", 0.06, b13 - a13 - 0.06, dict(g=0.45, swell=(0.25, 1.05), att=0.12, rel=0.08)),
]
one("13 high tremolo", a13, b13 - a13 + 0.1, -23.0, n13, stop=b13, damp=0.06, hp=600)

# Shot 14-15: no music

# Shot 16: one low string slides up; NOTHING ELSE under L14; resumes at grip16 into 17
a16, l14_start, g16, o17 = mk("swing16"), LN["L14"]["at"] - 0.04, mk("grip16"), mk("open17")
one("16 slide up pre-L14", a16, l14_start - a16 + 0.05, -22.5,
    [("vcs", "F2", 0.0, l14_start - a16, dict(g=0.65, swell=(0.4, 1.15), glide=5.0, att=0.08, rel=0.02))],
    stop=l14_start, damp=0.015)
one("16 grip climb", g16, o17 - g16 + 0.08, -21.5,
    [("vcs", "Bb2", 0.0, o17 - g16 + 0.04, dict(g=0.65, swell=(0.5, 1.1), glide=2.0, att=0.06, rel=0.04))],
    stop=o17 + 0.04, damp=0.03)

# Shot 17: at open17 everything grows; CUT DEAD at SNIP
snip = mk("SNIP")
d17 = snip - o17
n17 = [
    ("cbs", "F1", 0.0, d17, dict(g=0.75, swell=(0.18, 1.35), glide=3.0, att=0.06, rel=0.008, loud=True)),
    ("vcs", "C3", 0.0, d17, dict(g=0.70, swell=(0.15, 1.40), glide=3.5, att=0.06, rel=0.008, loud=True)),
    ("vas", "Db4", 0.05, d17 - 0.05, dict(g=0.60, swell=(0.12, 1.40), glide=4.0, att=0.08, rel=0.008, loud=True)),
    ("vtr", "F#5", 0.08, d17 - 0.08, dict(g=0.55, swell=(0.15, 1.35), glide=3.0, att=0.08, rel=0.008, loud=True)),
    ("drum", hc.CYM % "hit_softmall_roll2_cresc", 0.0, 0.35, dict(dur=d17, fade=0.01)),
]
one("17 swell to SNIP", o17, d17 + 0.05, -16.5, n17, stop=snip, damp=0.006)

# Shot 18: no music (silence + storyteller)

# Shot 19: one deep string from eyes19
a19, b19 = mk("eyes19"), E(19)
n19 = (bows("cbs", "F1", 0.0, b19 - a19, step=1.1, g=0.55, lo=0.55, hi=0.95)
       + bows("vcs", "F2", 0.06, b19 - a19, step=1.0, g=0.40, lo=0.45, hi=0.85))
one("19 deep string", a19, b19 - a19 + 0.1, -22.5, n19, stop=b19, damp=0.14)

# Shot 20: creak20 silk only (no music)

# Shot 21: low strings and drum grow from rise21; HIT on hug21
a21, hug21 = mk("rise21"), mk("hug21")
d21 = hug21 - a21
n21_grow = [
    ("cbs", "F1", 0.0, d21, dict(g=0.68, swell=(0.12, 1.3), glide=3.0, att=0.12, rel=0.02, loud=True)),
    ("vcs", "F2", 0.0, d21, dict(g=0.68, swell=(0.12, 1.35), glide=4.0, att=0.12, rel=0.02, loud=True)),
    ("vla", "C4", 0.15, d21 - 0.15, dict(g=0.50, swell=(0.10, 1.35), glide=4.0, att=0.14, rel=0.02, loud=True)),
    ("drum", hc.CYM % "hit_softmall_roll2_cresc", 0.0, 0.30, dict(dur=d21, fade=0.02)),
    ("drum", hc.GIANT % "f_1", 0.15, 0.35, dict(dur=0.6)),
    ("drum", hc.GIANT % "f_1", d21 * 0.52, 0.50, dict(dur=0.5)),
    ("drum", hc.GIANT % "ff_1", d21 * 0.80, 0.72, dict(dur=0.35)),
]
one("21 grow", a21, d21 + 0.05, -17.5, n21_grow, stop=hug21, damp=0.015)

hit_end = min(E(21), hug21 + 0.65)
n21_hit = [
    ("drum", hc.BD % "fff_1", 0.0, 1.0, dict(dur=0.6)),
    ("drum", hc.GIANT % "ff_1", 0.0, 0.85, dict(dur=0.6)),
    ("drum", hc.TIMP % (2, "v4"), 0.0, 0.65, dict(dur=0.55)),
    ("vc", "C2", 0.0, hit_end - hug21, dict(g=0.90, swell=(1.35, 0.45), att=0.004, rel=0.04, loud=True)),
    ("vc", "Db2", 0.0, hit_end - hug21, dict(g=0.85, swell=(1.35, 0.45), att=0.004, rel=0.04, loud=True)),
    ("vla", "F#3", 0.0, hit_end - hug21, dict(g=0.60, swell=(1.3, 0.4), att=0.004, rel=0.04, loud=True)),
    ("spc", "F2", 0.0, 0.35, dict(g=0.95, att=0.002, loud=True)),
]
one("21 HIT", hug21, hit_end - hug21 + 0.05, -13.5, n21_hit, stop=hit_end, damp=0.04)

# Shot 22: drums drive on tear22; at tip22 drums STOP DEAD
t22_list = M["tear22"] if isinstance(M["tear22"], list) else [M["tear22"]]
a22, tip22 = t22_list[0], mk("tip22")
beats22 = list(t22_list)
# Subdivide driving pulses between tear22 marks up to tip22
for i in range(len(t22_list) - 1):
    beats22.append(0.5 * (t22_list[i] + t22_list[i + 1]))
if t22_list[-1] + 0.17 < tip22 - 0.04:
    beats22.append(t22_list[-1] + 0.17)
if t22_list[-1] + 0.34 < tip22 - 0.04:
    beats22.append(t22_list[-1] + 0.34)
beats22 = sorted(t for t in beats22 if a22 <= t < tip22 - 0.03)
n22 = []
pitches22 = ["F2", "Gb2", "F2", "Ab2", "G2", "A2", "Bb2", "B2", "C3"]
for i, t in enumerate(beats22):
    u = i / max(1, len(beats22) - 1)
    off = t - a22
    n22.append(("drum", (hc.BD % "ff_1") if i % 2 == 0 else (hc.GIANT % "ff_1"), off, 0.65 + 0.35 * u, dict(dur=0.45)))
    n22.append(("drum", hc.TIMP % (2 + (i % 2), "v4"), off, 0.40 + 0.35 * u, dict(dur=0.35)))
    n22.append(("spc", pitches22[i % len(pitches22)], off, 0.28, dict(g=0.80 + 0.25 * u, att=0.002, loud=True)))
    n22.append(("spa", up(pitches22[i % len(pitches22)], 13), off, 0.24, dict(g=0.55 + 0.30 * u, att=0.002, loud=True)))
one("22 drums drive", a22, tip22 - a22 + 0.05, -14.5, n22, stop=tip22, damp=0.010)

# Shot 23-24: no music

# Shot 25-26: THE WALTZ WHOLE for the first time (music box + warm solo violin + low strings)
# Loses its notes one by one over "I let you believe it", the last note (bar 8 tonic F4) is MISSING. Never again.
a25 = mk("rip25", s=0.55)
w_lose = LN["L20"]["voiced"][-1][0]       # start of "I let you believe it."
q25 = (w_lose - a25) / 12.0               # bars 1-4 = 12 quarters (about 112 to the minute: tender); bar 7 lands right on "I let you believe it."
stop26 = min(mk("knot26", s=-0.06), E(26))
play_waltz("25-26 waltz whole", a25, q25, pick=[0, 1, 2, 3, 6, 7], db=-17.0, stop=stop26, damp=0.14,
           full=True, lose_bar=6, omit_last=True, key="waltz25")

# Shot 27: no music

# Shot 28-30: one held string climbs from 28 to 29, holds through 29, CUT DEAD at letgo30
a28, s29, lg30 = S(28, 0.1), S(29), mk("letgo30")
n28 = (bows("vno", "A4", 0.0, s29 - a28, step=0.85, g=0.55, lo=0.55, hi=1.05, bend=5.0)
       + bows("vas", "A3", 0.15, s29 - a28, step=0.95, g=0.35, lo=0.45, hi=0.95, bend=5.0)
       + bows("vno", "D5", s29 - a28, lg30 - a28, step=0.85, g=0.62, lo=0.80, hi=1.05, bend=0.0)
       + bows("vas", "D4", s29 - a28, lg30 - a28, step=0.95, g=0.38, lo=0.70, hi=0.95, bend=0.0))
one("28-30 climb and hold", a28, lg30 - a28 + 0.05, -21.0, n28, stop=lg30, damp=0.010)

# Shot 31-33: no music

# Shot 34: the first low cello note of shot 1 returns, cut DEAD at black in the middle of the second pull. No tail.
p34a, p34b, blk = mk("pull34", 0), mk("pull34", 1), mk("black")
n34 = [
    ("vcs", "F2", 0.0, max(0.3, p34b - p34a + 0.12), dict(g=0.65, swell=(0.25, 1.05), att=0.14, rel=0.14)),
    ("cbs", "F1", 0.05, max(0.3, p34b - p34a), dict(g=0.30, swell=(0.2, 0.85), att=0.18, rel=0.16)),
    ("vcs", "F2", p34b - p34a, max(0.15, blk - p34b + 0.05), dict(g=0.72, swell=(0.35, 1.15), att=0.08, rel=0.01)),
    ("cbs", "F1", p34b - p34a + 0.03, max(0.12, blk - p34b + 0.05), dict(g=0.34, swell=(0.25, 0.95), att=0.10, rel=0.01)),
]
one("34 cello return", p34a, blk - p34a + 0.05, -20.5, n34, stop=blk, damp=0.005)

# ================ WRITE score.ogg + score.json ================
o = OUT[:int(round(END * SR))]
g = min(1.0, 0.89 / (np.abs(o).max() + 1e-12))
tmp_wav = f"{ROOT}/out/legend-gr/mix/score.wav"
os.makedirs(os.path.dirname(tmp_wav), exist_ok=True)
wavfile.write(tmp_wav, SR, (o * g).astype(np.float32))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp_wav, "-c:a", "libvorbis", "-q:a", "5", f"{HERE}/score.ogg"], check=True)
json.dump({
    "scale": round(float(g), 4),
    "waltz_bpm": WALTZ_BPM,
    "moments": {k: [round(z, 3) for z in v] if isinstance(v, list) else round(v, 3) for k, v in M.items()},
    "segments": [[n, round(a, 3), round(b, 3), db] for n, a, b, db in ROWS],
}, open(HERE + "/score.json", "w", encoding="utf-8"), indent=0)
for r in ROWS:
    print(f"{r[0]:24s} {r[1]:7.2f}-{r[2]:7.2f}  {r[3]} dB")
print("scale", round(float(g), 4))
