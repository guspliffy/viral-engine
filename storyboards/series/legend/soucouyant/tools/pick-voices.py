#!/usr/bin/env python3
# Final voices of The Soucouyant:  python3 pick-voices.py <folder with all takes L101.wav + .words.json ...> <vo folder> [<vo-takes folder>]
# needs numpy + pyworld (python3 -m venv /tmp/vv && /tmp/vv/bin/pip install numpy pyworld "setuptools<81") and ffmpeg with rubberband.
# picks.json: line -> take, or [take, [first word, end word]] (a line read inside a longer sentence: cut out in the silence round it).
#   "L07": {"take": [..], "sung": 1.0 | 0.5}  her counting song: vowels stretched to the melody, pitch laid on it (WORLD), 25 % of her own movement kept
#   "L25" / "L27": {"chorus": {take: [first word, end word]}, "times": {take: word times by forced alignment (wav2vec2)}, "loud": [takes]}  ONE street out of many mouths: every word starts together
# then: python3 make-timing.py ; node tools/svg2d/wordcheck.mjs <vo folder> --fix ; python3 make-timing.py
import json, os, subprocess, sys, shutil, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; ALL = sys.argv[3] if len(sys.argv) > 3 else None; os.makedirs(OUT, exist_ok=True)
PICK = json.load(open(HERE + "/picks.json"))
TEXT = {l[0]: l[2] for l in json.load(open(HERE + "/../lines.json"))["lines"]}

def rd(p):
    w = wave.open(p); r, ch = w.getframerate(), w.getnchannels(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, ch).astype(float) / 32768
    return r, a.mean(1)
def wr(p, r, a):
    a = a[:, None] if a.ndim == 1 else a; o = wave.open(p, "wb"); o.setnchannels(a.shape[1]); o.setsampwidth(2); o.setframerate(r); o.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
def words(take): return json.load(open(f"{SRC}/{take}.words.json"))
def quiet(x, r, a, b):
    """the quietest 10 ms between a and b (seconds)"""
    h = r // 200; i0, i1 = max(0, int(a * r)), min(len(x) - 2 * h, int(b * r))
    if i1 <= i0: return max(0, min(len(x) / r, (a + b) / 2))
    e = [(np.mean(x[i:i + 2 * h] ** 2), i) for i in range(i0, i1, h)]; return (min(e)[1] + h) / r
def part(take, rng, times=None):
    """the take, or only its words rng = [first, end): sound and words, both from 0; times = word times that replace Whisper's (it writes numbers as one token)"""
    r, x = rd(f"{SRC}/{take}.wav"); W = [["", a, b] for a, b, *_ in times] if times else words(take)
    if rng is None: return r, x, W
    i, j = rng
    a = quiet(x, r, W[i - 1][2] - .12, W[i][1] + .06) if i else 0.0
    b = quiet(x, r, W[j - 1][2] - .06, W[j][1] + .12) if j < len(W) else len(x) / r
    y = x[int(a * r):int(b * r)].copy(); f, g = int(.008 * r), int(.02 * r); y[:f] *= np.linspace(0, 1, f); y[-g:] *= np.linspace(1, 0, g)
    d = len(y) / r; return r, y, [[w, round(max(0, s - a), 3), round(min(d, e - a), 3)] for w, s, e in W[i:j]]
def relabel(W, line):
    """the script's words over Whisper's times"""
    want = TEXT[line].split()
    if len(W) == len(want): return [[w, a, b] for w, (_, a, b) in zip(want, W)]
    d0, d = W[0][1], W[-1][2] - W[0][1]; tot = sum(len(w) for w in want); t = d0; out = []
    for w in want: out.append([w, round(t, 3), round(t + d * len(w) / tot, 3)]); t += d * len(w) / tot
    print(line, "word count differs, laid by letters", len(W), len(want)); return out
def save(line, r, x, W):
    wr(f"{OUT}/{line}.wav", r, x); json.dump(W, open(f"{OUT}/{line}.words.json", "w"))

# ---------- L07: THE SONG. 3/4, four bars: One (2) for the (1) | moon (3) | Two (2) for the (1) | sea (3). Six notes, semitones from her speaking pitch.
MELODY = [("One", [0], 4, 2), ("for the", [1, 2], 2, 1), ("moon", [3], 0, 3), ("Two", [4], 5, 2), ("for the", [5, 6], 2, 1), ("sea", [7], -3, 3)]
BEAT, BREATH = .34, .13
def sing(r, x, W, amount, BEAT=BEAT):
    import pyworld as pw
    x = np.ascontiguousarray(x, np.float64); FP = 5.0
    f0, t = pw.harvest(x, r, f0_floor=90, f0_ceil=450, frame_period=FP); f0 = pw.stonemask(x, f0, t, r)
    sp, ap = pw.cheaptrick(x, f0, t, r), pw.d4c(x, f0, t, r)
    speak = float(np.median(f0[f0 > 0])); en = np.sqrt(sp.sum(1)); N = len(f0); fr = lambda s: max(0, min(N - 1, int(round(s * 1000 / FP))))
    peak = en.max(); W = [list(w) for w in W]
    for j in range(len(W)):                       # aligned words are tight: each runs up to the next, but never into a silence
        nxt = W[j + 1][1] if j + 1 < len(W) else len(x) / r; a, b = fr(W[j][1] - .04), fr(min(nxt, W[j][2] + .5))
        while a < b - 4 and en[a] < .05 * peak: a += 1
        e = max(fr(W[j][2]), a + 4)
        while e < b and en[e] >= (.03 if j + 1 == len(W) else .05) * peak: e += 1
        W[j][1], W[j][2] = a * FP / 1000, min(e, b) * FP / 1000
    src, note, note_i = [], [], []; out_words = [None] * 8; dt = FP / 1000; clock = 0.0
    for k, (name, idx, semi, beats) in enumerate(MELODY):
        dur = beats * BEAT - (BREATH if name == "moon" else 0)
        segs = []                                   # per word: onset, vowel, coda (source frames)
        for j in idx:
            a, b = fr(W[j][1]), max(fr(W[j][1]) + 4, fr(W[j][2]))
            e = en[a:b + 1]; v = (f0[a:b + 1] > 0) & (e > .4 * e.max()); best, s = (0, 0), None
            for q in range(len(v) + 1):
                if q < len(v) and v[q]: s = q if s is None else s
                elif s is not None:
                    if q - s > best[1] - best[0]: best = (s, q)
                    s = None
            v0, v1 = (a + best[0], a + best[1]) if best[1] > best[0] else (a, b)
            segs.append((j, a, v0, v1, b))
        fixed = sum((v0 - a) + (b - v1) for _, a, v0, v1, b in segs) * dt
        squeeze = min(1.0, .55 * dur / fixed) if fixed else 1.0
        free = dur - fixed * squeeze; vl = [max(1, v1 - v0) for _, _, v0, v1, _ in segs]
        if len(segs) > 1: share = [free * .45, free * .55]                  # "for the": both short, "the" a touch longer
        else: share = [free]
        for (j, a, v0, v1, b), vd in zip(segs, share):
            t0 = clock
            for s0, s1, d in ((a, v0, (v0 - a) * dt * squeeze), (v0, v1, vd), (v1, b, (b - v1) * dt * squeeze)):
                n = int(round(d / dt))
                if n < 1 or s1 <= s0: clock += n * dt; continue
                u = np.linspace(0, 1, n, endpoint=False)
                if s1 == v1 and s0 == v0:             # a long vowel: walk into its steady middle, rest there with a slow drift, walk out
                    L = s1 - s0; ramp = min(n // 3, L // 3 + 1); mid = n - 2 * ramp
                    pos = np.concatenate([np.linspace(s0, s0 + L * .4, ramp, endpoint=False), s0 + L * (.4 + .2 * np.linspace(0, 1, mid, endpoint=False)), np.linspace(s0 + L * .6, s1 - 1, ramp)])
                else: pos = s0 + u * (s1 - s0)
                src += list(pos); note += [semi] * len(pos); note_i += [k] * len(pos); clock += len(pos) * dt
            out_words[j] = [None, round(t0, 3), round(clock, 3)]
        if name == "moon":                            # a small breath, under 0.18 s so it stays one line
            nb = int(round(BREATH / dt)); b = segs[-1][4]; src += list(np.linspace(b, min(N - 1, b + 8), nb)); note += [None] * nb; note_i += [-1] * nb; clock += nb * dt
    src = np.clip(np.array(src), 0, N - 1); i = np.floor(src).astype(int); j = np.minimum(i + 1, N - 1); u = (src - i)[:, None]
    S = sp[i] * (1 - u) + sp[j] * u; A = np.asfortranarray(ap[i] * (1 - u) + ap[j] * u); S = np.ascontiguousarray(S); A = np.ascontiguousarray(A)
    near = np.round(src).astype(int); voiced = f0[near] > 0
    M = len(src); target = np.array([n if n is not None else np.nan for n in note], float)
    idx = np.arange(M); target = np.interp(idx, idx[~np.isnan(target)], target[~np.isnan(target)])
    g = int(.075 / dt); kern = np.hanning(g + 2)[1:-1]; kern /= kern.sum(); target = np.convolve(np.pad(target, g, mode="edge"), kern, "same")[g:-g]      # glide 75 ms
    own = np.where(f0 > 0, 12 * np.log2(np.maximum(f0, 1) / speak), np.nan); gi = np.arange(N); own = np.interp(gi, gi[f0 > 0], own[f0 > 0])[near]
    w = int(.25 / dt); slow = np.convolve(np.pad(own, w, mode="edge"), np.ones(w) / w, "same")[w:-w]; move = np.clip(own - slow, -2, 2)
    age = np.zeros(M); c = 0
    for q in range(M): c = c + 1 if q and note_i[q] == note_i[q - 1] else 0; age[q] = c * dt
    vib = .12 * np.clip((age - .28) / .25, 0, 1) * np.sin(2 * np.pi * 5.0 * age)
    sung = target + .25 * move + vib
    semis = amount * sung + (1 - amount) * own
    F = np.ascontiguousarray(np.where(voiced, speak * 2 ** (semis / 12), 0.0))
    y = pw.synthesize(F, S, A, r, FP)
    # a soft in and out, loudness a little swelling over each held note
    n = len(y); env = np.ones(n); h = int(.02 * r); env[:h] *= np.linspace(0, 1, h); env[-int(.18 * r):] *= np.linspace(1, 0, int(.18 * r)) ** 1.3
    for k in range(6):
        q = [z for z in range(M) if note_i[z] == k]
        if len(q) * dt > .5: a, b = int(q[0] * dt * r), min(n, int((q[-1] + 1) * dt * r)); env[a:b] *= 1 + .16 * np.sin(np.linspace(0, np.pi, b - a)) - .04
    a, b = int(.01 * r), 0
    y = y * env; y *= min(1.0, .89 / np.abs(y).max()) * 1.0
    for q, o in enumerate(out_words): o[0] = TEXT["L07"].split()[q]
    hz = [round(speak * 2 ** (s / 12), 1) for _, _, s, _ in MELODY]
    return y, out_words, speak, hz

# ---------- the street: every voice's words stretched onto the median word times (rubberband), 0..35 ms apart, a little left and right
def lufs_gain(x, r):
    h = r // 20; e = np.array([np.mean(x[i:i + h] ** 2) for i in range(0, len(x) - h, h)]); e = e[e > .02 * e.max()]; return .09 / (np.sqrt(e.mean()) + 1e-9)
def stretch(x, r, tempo):
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f64le", "-ar", str(r), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={tempo:.5f}:transients=smooth:detector=soft:pitchq=quality", "-f", "f64le", "-"], input=x.astype(np.float64).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float64)
def chorus(line, spec):
    V = {}
    for take, rng in spec["chorus"].items():
        if not os.path.exists(f"{SRC}/{take}.wav"): continue
        r, x, W = part(take, rng, spec.get("times", {}).get(take))
        if len(W) != len(TEXT[line].split()): print(line, take, "word count differs, left out:", [w for w, _, _ in W]); continue
        V[take] = (r, x * lufs_gain(x, r), W)
    n = len(TEXT[line].split())
    def marks(x, r, W):                              # the start of every word + the end of the voice
        e = np.abs(x); h = r // 100; lv = np.array([e[i:i + h].max() for i in range(0, len(e) - h, h)]); on = np.nonzero(lv > .06 * lv.max())[0]
        first, last = on[0] * h / r, (on[-1] + 1) * h / r
        m = [first]
        for _, s, _ in W[1:]: m.append(max(m[-1] + .06, s))
        m.append(max(m[-1] + .12, last)); return m
    MK = {t: marks(v[1], v[0], v[2]) for t, v in V.items()}
    D = np.median(np.array([np.diff(m) for t, m in MK.items() if t not in spec.get("late", [])]), 0)      # "late" = a voice that arrived after the timing was fixed: it follows the others
    r = next(iter(V.values()))[0]; T = np.concatenate([[.04], .04 + np.cumsum(D)]); total = int((T[-1] + .25) * r)
    mix = np.zeros((total, 2)); pad = int(.035 * r); xf = int(.012 * r)
    OFF = [0, .014, .027, .006, .033, .019]; PAN = [-.28, .24, -.1, .42, -.45, .12]
    for q, (take, (rr, x, W)) in enumerate(V.items()):
        assert rr == r
        m = MK[take]; y = np.zeros(total)
        for k in range(n):
            a, b = int(m[k] * r), int(m[k + 1] * r); tempo = (b - a) / max(1, D[k] * r)
            tempo = min(2.2, max(.5, tempo))
            left, right = min(pad, a), min(pad, len(x) - b)
            seg = stretch(x[a - left:b + right], r, tempo)
            l2 = int(round(left / tempo)); want = int(round(D[k] * r)); head = min(xf, l2)
            tail = xf; s = seg[l2 - head:l2 + want + tail].copy()
            if len(s) < 3 * xf: continue
            s[:head] *= np.sin(np.linspace(0, np.pi / 2, head)) if head else 1; s[-tail:] *= np.cos(np.linspace(0, np.pi / 2, tail))
            i0 = int(round(T[k] * r)) - head; y[i0:i0 + len(s)] += s[:total - i0]
        off = int(OFF[q % 6] * r); g = 1.3 if take in spec.get("loud", []) else .82; a = (PAN[q % 6] + 1) * np.pi / 4
        y = np.roll(y, off); y[:off] = 0; mix[:, 0] += y * g * np.cos(a); mix[:, 1] += y * g * np.sin(a)
    mix *= .89 / np.abs(mix).max()
    want = TEXT[line].split(); W = [[want[k], round(float(T[k]) + .015, 3), round(float(T[k + 1]) + .015, 3)] for k in range(n)]
    print(line, "street of", len(V), "voices,", round(total / r, 2), "s")
    save(line, r, mix, W)

for line, v in PICK.items():
    if line.startswith("_"): continue
    if isinstance(v, dict) and "chorus" in v: chorus(line, v); continue
    if isinstance(v, dict):                          # the song
        take, rng = (v["take"] + [None])[:2] if isinstance(v["take"], list) else (v["take"], None)
        if not os.path.exists(f"{SRC}/{take}.wav"): print(line, "take missing", take); continue
        r, x, W = part(take, rng)
        T = PICK.get("_times", {}).get(line)
        if T: W = [[w, a, b] for w, (a, b) in zip(TEXT[line].split(), T)]
        y, ws, speak, hz = sing(r, x, W, v["sung"], v.get("beat", BEAT))
        save(line, r, y, ws)
        SC = HERE + "/../sound/score.json"; J = json.load(open(SC)) if os.path.exists(SC) else {}
        NAMES = "C C# D D# E F F# G G# A A# B".split(); tonic = 69 + 12 * np.log2(speak / 440)
        J["melody"] = dict(_about="the counting song, six notes in 3/4; semi = semitones from her speaking pitch; midi = as she sings it", speak_hz=round(speak, 1), beat_s=v.get("beat", BEAT), sung=v["sung"],
            notes=[dict(word=n, semi=s, beats=b, hz=h, midi=int(round(tonic + s)), name=NAMES[int(round(tonic + s)) % 12] + str(int(round(tonic + s)) // 12 - 1)) for (n, _, s, b), h in zip(MELODY, hz)])
        json.dump(J, open(SC, "w"), indent=1)
        print(line, take, "sung", v["sung"], "speaking", round(speak), "Hz, length", round(len(y) / r, 2)); continue
    take, rng = v if isinstance(v, list) else (v, None)
    if not os.path.exists(f"{SRC}/{take}.wav"): print(line, "take missing", take); continue
    r, x, W = part(take, rng)
    T = PICK.get("_times", {}).get(line)      # forced alignment (wav2vec2) of the cut take: better than Whisper's
    if T: W = [[w, a, b] for w, (a, b) in zip(TEXT[line].split(), T)]
    af = PICK.get("_af", {}).get(line)          # a dull or noisy take brightened and cleaned, never the voice changed
    save(line, r, x, relabel(W, line))
    if af: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/{line}.wav", "-af", af, "-ar", str(r), "-c:a", "pcm_s16le", f"{OUT}/{line}.tmp.wav"], check=True); os.replace(f"{OUT}/{line}.tmp.wav", f"{OUT}/{line}.wav")
if ALL:
    os.makedirs(ALL, exist_ok=True)
    for f in sorted(os.listdir(SRC)):
        if f.endswith((".wav", ".words.json", ".txt")): shutil.copy(f"{SRC}/{f}", f"{ALL}/{f}")
