#!/usr/bin/env python3
# The Evil Eye: THE LULLABY, our own tune, and the one place where it is played (score.py imports it).
#   3/4, four bars, A minor, narrow (A3 to F4), every bar the same rhythm and the same shape: quaver, quaver, crotchet, crotchet; three notes that fall, one that comes back up:
#     F E C ^E | E D B ^D | F E C ^E | D C A ^E      sung: "Close your / eyes, / my love" ^guitar alone | "close your / eyes" / guitar alone ...        low open string under each bar: A E A D
#   Instrument: Spanish classical guitar, nylon strings, one recorded note per key (FreePats, CC0) https://github.com/freepats/spanish-classical-guitar  -> git clone --depth 1 <address> out/instruments/guitar
# THE TUNE FOLLOWS THE VOICE: note 1, 2, 3 of a bar stand on the vowel of "Close", "eyes", "love" (heard in the take itself, see heard()); the fourth lies half way to the next phrase; without a voice the tempo eases towards 66 a minute.
#   python3 .../sound/lullaby.py <vo dir> <out.wav> [--sung]       the sketch: L19 with the tune, 1 s of nothing, L32 with the tune (+ cello); prints note times against word times
# needs numpy, scipy, pyworld (the humming); the exact word times come from faster-whisper in /tmp/vv or $WHISPER_PY (kept in sound/heard.json; without it the times of timing.json are used)
import hashlib, json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../.."); SR = 44100
GUI = os.environ.get("GUITAR", ROOT + "/out/instruments/guitar/samples")
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
midi = lambda n: PC[n[0]] + (n[1] == "#") + 12 * (int(n[-1]) + 1) if isinstance(n, str) else n
BARS = [("F4", "E4", "C4", "E4"), ("E4", "D4", "B3", "D4"), ("F4", "E4", "C4", "E4"), ("D4", "C4", "A3", "E4")]; LOW = ["A2", "E2", "A2", "D3"]; BEAT = [0, .5, 1, 2]
def rd(p, sr=SR): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)

# ---- the real word times of a take (s from its beginning)
def heard(ids, vo):
    P = HERE + "/heard.json"; H = json.load(open(P)) if os.path.exists(P) else {}; key = lambda f: hashlib.md5(open(f, "rb").read()).hexdigest()[:12]
    F = {i: f"{vo}/{i}.wav" for i in ids if os.path.exists(f"{vo}/{i}.wav")}; todo = {i: f for i, f in F.items() if key(f) not in H}; py = os.environ.get("WHISPER_PY", "/tmp/vv/bin/python")
    if todo and os.path.exists(py):
        code = ("import sys,json,subprocess,numpy as np\nfrom faster_whisper import WhisperModel\nm=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=2);o={}\n"
                "for f in sys.argv[1:]:\n a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)\n"
                " s,_=m.transcribe(a,word_timestamps=True,language='en');o[f]=[[w.word.strip(),round(float(w.start),3),round(float(w.end),3)] for x in s for w in x.words]\nprint(json.dumps(o))")
        r = subprocess.run([py, "-c", code, *todo.values()], capture_output=True, text=True)
        if r.returncode == 0:
            for i, f in todo.items(): H[key(f)] = json.loads(r.stdout.strip().split("\n")[-1])[f]
            json.dump(H, open(P, "w"), indent=0)
        else: print("heard: the transcriber failed, word times of timing.json are used:", r.stderr[-200:])
    return {i: H[key(f)] for i, f in F.items() if key(f) in H}
def sung(words, wav=None):
    """[[close, eyes, love], [close, eyes]] in s of the take: the vowel, where a singer puts the note"""
    norm = lambda w: "".join(c for c in w.lower() if c.isalpha()); W = [[norm(w), a, b] for w, a, b in words]; pick = lambda n: [(a, b) for w, a, b in W if w == n]
    C, Y, V = pick("close"), pick("eyes"), pick("love")
    if len(C) < 2 or len(Y) < 2 or not V: return None
    x = rd(wav) if wav else None
    if x is not None: b = sosfiltfilt(butter(2, [250, 1000], "band", fs=SR, output="sos"), x); h = 441; e = np.sqrt((b[:len(b) // h * h].reshape(-1, h) ** 2).mean(1))
    def vowel(a, z):
        if x is None: return a + .05
        i0, i1 = int(a * 100), max(int(a * 100) + 6, int(z * 100)); s = e[i0:i1]; return a + min(.14, int(np.argmax(s > .6 * s.max())) / 100) if len(s) else a
    return [[vowel(*C[0]), vowel(*Y[0]), vowel(*V[0])], [vowel(*C[1]), vowel(*Y[1])]]

# ---- the guitar
MEM = {}
def _s(n):
    if n not in MEM:
        x = rd(f"{GUI}/{n}.flac"); e = np.abs(x); x = x[max(0, int(np.argmax(e > .12 * e.max())) - 90):]; MEM[n] = x / np.sqrt((x[:int(.4 * SR)] ** 2).mean()) * .1
    return MEM[n]
NAMES = "C C# D D# E F F# G G# A A# B".split(); have = lambda m: os.path.exists(f"{GUI}/{NAMES[m % 12]}{m // 12 - 1}.flac")
def guitar(n, sec, g=1., soft=0., rel=.25, late=0.):
    """one plucked nylon string; soft 0..1 = nearer the fingertip than the nail"""
    m = midi(n); k = min((q for q in range(31, 85) if have(q)), key=lambda q: abs(q - m)); a = _s(f"{NAMES[k % 12]}{k // 12 - 1}"); N = int(sec * SR); pos = np.arange(N) * 2 ** ((m - k) / 12); L = len(a) - 2; i = np.minimum(pos.astype(int), L); x = (a[i] * (1 - pos + i) + a[i + 1] * (pos - i)) * (pos < L)
    if soft: x = x * (1 - soft) + soft * sosfiltfilt(butter(1, 1500, "low", fs=SR, output="sos"), x)
    z = max(2, min(N // 2, int(rel * SR))); x[-z:] *= np.linspace(1, 0, z) ** 2; return x * g
def grid(anchors, bars, bar_sec, t_end=None, brk=None):
    """anchors: [[t1, t2, t3], [t1, t2]] = the sung notes of the first bars. -> [(bar, note 0-3, t, seconds to the next note)]; brk = the tune is cut there, just before the third note of a bar"""
    T = []; n0 = len(anchors)
    if n0:
        b1 = anchors[1][0] - anchors[0][0]; free = max(b1 * 1.12, min(bar_sec, 2.2)); starts = [anchors[0][0], anchors[1][0], anchors[1][0] + free]
    else: starts = [0.]; free = bar_sec
    if brk is not None:                                      # whole bars + the first two notes of the next one
        left = brk - starts[-1]; n = max(0, min(range(0, 9), key=lambda k: abs(np.log(max(.2, left / (k + .31)) / max(free, bar_sec * .92))))); free = left / (n + .31); bars = n0 + n + 1
    while len(starts) <= bars: starts.append(starts[-1] + free)
    for b in range(bars):
        a, z = starts[b], starts[b + 1]; A = anchors[b] if b < n0 else []
        t = [a + (z - a) * q / 3 for q in BEAT]
        for i, v in enumerate(A): t[i] = v
        if len(A) == 3: t[3] = (t[2] + z) / 2                # the note that comes back up: half way to the next phrase
        if len(A) == 2: r = z - t[1]; t[2] = t[1] + r * .3; t[3] = t[1] + r * .64
        for i in range(4): T.append((b, i, t[i], (t[i + 1] if i < 3 else z) - t[i]))
    return [n for n in T if (brk is None or n[2] < brk - .05) and (t_end is None or n[2] < t_end - .05)]
def play(G, sec, octave=0, stop=None, low=True, soft=.25, damp=.05, first=0):
    """the notes of grid() on the guitar: tune + one low open string per bar; stop = the hand falls on the strings"""
    x = np.zeros(int((sec + .1) * SR)); H = [.95, .82, .9, .62]
    for b, i, t, d in G:
        n = midi(BARS[(b + first) % 4][i]) + 12 * octave; y = guitar(n, min(3.2, d + 1.3), H[i], soft); k = int(t * SR); q = min(len(y), len(x) - k); q > 0 and np.add.at(x, slice(k, k + q), y[:q])
        if i == 0 and low: y = guitar(LOW[(b + first) % 4], 3.4, .62, .3); k = int((t - .012) * SR) if t > .012 else 0; q = min(len(y), len(x) - k); q > 0 and np.add.at(x, slice(k, k + q), y[:q])
    if stop is not None: k, z = int(stop * SR), int(damp * SR); x[k - z:k] *= np.linspace(1, 0, z) ** 1.5; x[k:] = 0
    return x[:int(sec * SR)]

# ---- the humming (14): the girl's own hummed takes (cut: sound/fx/hum-src.ogg), each "mm" stretched to its note and laid on its pitch
def hum(G, sec, src, stop=None, first=0):
    import pyworld as pw
    fs = 24000; a = rd(src, fs); h = fs // 100; e = np.sqrt((a[:len(a) // h * h].reshape(-1, h) ** 2).mean(1)); v = e > .08 * e.max(); segs, s = [], None
    for k in range(len(v) + 1):
        on = k < len(v) and v[k]
        if on and s is None: s = k
        if not on and s is not None:
            if k - s >= 12: segs.append((s * h, k * h))
            s = None
    A = []
    for p, q in segs:
        y = a[max(0, p - 2 * h):q + 2 * h].copy(); f, t = pw.harvest(y, fs, f0_floor=150, f0_ceil=600); f = pw.stonemask(y, f, t, fs); A.append((f, pw.cheaptrick(y, f, t, fs), pw.d4c(y, f, t, fs)))
    out = np.zeros(int((sec + .3) * fs)); L = [n for n in G]; w = 0.
    for j, (b, i, t0, d) in enumerate(L):
        f, sp, ap = A[j % len(A)]; vo_ = np.where(f > 0)[0]; p, q = vo_[0], vo_[-1]; n = len(range(p, q)); D = (min(d, 1.5) - (.16 if i == 3 else .015)); N = max(12, int(D * 200))
        at = min(9, n // 4); rl = min(8, n // 4); mid = np.linspace(at, n - rl, max(2, N - at - rl)); wob = .5 - .5 * np.cos(np.linspace(0, 2 * np.pi * max(1, round((N - at - rl) / 60)), len(mid))); core = at + (n - rl - at) * (.25 + .5 * wob)      # the middle goes to and fro: never one frozen sound
        pos = np.r_[np.linspace(0, core[0], at), core, np.linspace(core[-1], n - 1, rl)]; idx = np.clip(p + np.round(pos).astype(int), 0, len(f) - 1); tt = np.arange(len(idx)) / 200
        m = midi(BARS[(b + first) % 4][i]); prev = midi(BARS[(L[j - 1][0] + first) % 4][L[j - 1][1]]) if j and i else m - .7
        curve = m + (prev - m) * np.exp(-tt / .035) + .13 * np.sin(2 * np.pi * 4.9 * tt + j) * np.clip((tt - .28) / .3, 0, 1) - .35 * np.clip((tt - D + .12) / .12, 0, 1); own = 12 * np.log2(np.maximum(f[idx], 1) / np.median(f[f > 0])); own[f[idx] == 0] = 0; curve += .08 * np.clip(own, -1, 1) - .06
        y = pw.synthesize(440 * 2 ** ((curve - 69) / 12), np.ascontiguousarray(sp[idx]), np.ascontiguousarray(np.minimum(1, ap[idx] * 1.3 + .04)), fs, 5.0); g = np.ones(len(y)); u, z = int(.05 * fs), int(min(.22, D / 3) * fs); g[:u] = np.linspace(0, 1, u) ** 1.2; g[-z:] *= np.linspace(1, 0, z) ** 1.3; g *= np.linspace(1, .72, len(y)); y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * .1 * g * [1, .9, .95, .7][i]
        k = int(t0 * fs); q_ = min(len(y), len(out) - k); out[k:k + q_] += y[:q_]
    x = np.interp(np.arange(int(sec * SR)) / SR, np.arange(len(out)) / fs, out)
    if stop is not None: k, z = int(stop * SR), int(.05 * SR); x[k - z:k] *= np.linspace(1, 0, z) ** 1.5; x[k:] = 0
    return x
def cello(n, sec, g=1., att=.35, rel=.5):
    """the celli of VSCO 2 CE (CC0; there is no single cello in it), one low bow, warm"""
    D = os.environ.get("VSCO", ROOT + "/out/instruments/vsco") + "/Strings/Cello Section/susvib/"; import re
    m = midi(n); F = [(midi(q[1]) + 12, f) for f in sorted(os.listdir(D)) for q in [re.search(r"_([A-G]#?\d)_v1", f)] if q]; k, f = min(F, key=lambda z: abs(z[0] - m)); a = rd(D + f); a = a[int(np.argmax(np.abs(a) > .05 * np.abs(a).max())):]; N = int(sec * SR)
    pos = np.arange(N) * 2 ** ((m - k) / 12); lo, hi = int(.7 * SR), len(a) - int(.5 * SR); o = pos > hi; w = max(1, hi - lo); z = (pos[o] - hi) % (2 * w); pos[o] = np.where(z < w, hi - z, hi - 2 * w + z); i = pos.astype(int); x = a[i] * (1 - pos + i) + a[i + 1] * (pos - i)
    x = x / np.sqrt((x ** 2).mean()) * .1; u, v = min(N // 2, int(att * SR)), min(N // 2, int(rel * SR)); x[:u] *= np.sin(np.linspace(0, np.pi / 2, u)) ** 1.5; x[-v:] *= np.cos(np.linspace(0, np.pi / 2, v)) ** 1.5; return x * g
CELLO = ["A2", "G#2", "A2", "D2"]                             # under each bar of 23; the second one leans on the note that never lets the tune come to rest
def cello_line(G, sec, end):
    x = np.zeros(int((sec + .1) * SR)); B = [n for n in G if n[1] == 0]
    for j, (b, _, t, d) in enumerate(B): z = B[j + 1][2] if j + 1 < len(B) else end; y = cello(CELLO[b % 4], z - t + .12, att=.4, rel=.35); k = int(t * SR); q = min(len(y), len(x) - k); x[k:k + q] += y[:q]
    return x[:int(sec * SR)]
def onpitch(v, an, octave, keep=.35):
    """OPTION, not used unless asked for: the same take, same words, same timing, its pitch laid on the notes of the tune (keep = share of the speaking melody that stays)"""
    import pyworld as pw
    f, t = pw.harvest(v, SR, f0_floor=90, f0_ceil=600); f = pw.stonemask(v, f, t, SR); sp, ap = pw.cheaptrick(v, f, t, SR), pw.d4c(v, f, t, SR); on = f > 0; p = np.where(on, 69 + 12 * np.log2(np.maximum(f, 1) / 440), 0.)
    st = [(a - .15, BARS[b][i]) for b, A in enumerate(an) for i, a in enumerate(A)]; tgt = np.zeros(len(f)); own = np.zeros(len(f)); E_ = [z[0] for z in st[1:]] + [1e9]
    for (a, n), z in zip(st, E_): m = (t >= a) & (t < z); q = m & on; tgt[m] = midi(n) + 12 * octave; own[q] = p[q] - np.median(p[q]) if q.any() else 0
    k = np.hanning(17); k /= k.sum(); tgt[t < st[0][0]] = midi(st[0][1]) + 12 * octave; tgt = np.convolve(np.pad(tgt, 8, "edge"), k, "valid"); return pw.synthesize(np.where(on, 440 * 2 ** ((tgt + keep * np.clip(own, -4, 4) - 69) / 12), 0.), sp, ap, SR, 5.0)[:len(v)]
def small_room():                                            # one short reflection for voice AND guitar (tile floor, plaster walls, a bed): ee-mix.mjs uses the same file
    n = int(.42 * SR); r = np.random.RandomState(4); ir = np.stack([sosfiltfilt(butter(2, [230, 4200], "band", fs=SR, output="sos"), r.randn(n)) * np.exp(-np.arange(n) / SR * 13) for _ in (0, 1)], 1); ir[:int(.007 * SR)] = 0
    for t, g in ((.0091, 5.), (.0137, -3.6), (.0212, 3.), (.0318, -2.)): ir[int(t * SR), 0] += g; ir[int(t * 1.09 * SR), 1] += g
    return ir / np.sqrt((ir ** 2).sum(0))
def lufsish(x):                                              # level of the loud part (400 ms steps within 12 dB of the top)
    m = x if x.ndim == 1 else x.mean(1); h = int(.1 * SR); e = (m[:len(m) // h * h].reshape(-1, h) ** 2).mean(1); return 10 * np.log10(e[e > e.max() / 16].mean() + 1e-12)

if __name__ == "__main__":
    vo, out = sys.argv[1], sys.argv[2]; SUNG = "--sung" in sys.argv; R = small_room(); parts = []; H = heard(["L19", "L32"], vo)
    for i in ("L19", "L32"):
        v = rd(f"{vo}/{i}.wav"); an = sung(H[i], f"{vo}/{i}.wav"); LEAD = .25; v = onpitch(v, an, 0 if i == "L19" else -1) if SUNG else v; an = [[t + LEAD for t in a] for a in an]; bar = 2.73 if i == "L32" else 2.5
        G = grid(an, 4 if i == "L19" else 3, bar); tend = G[-1][2] + G[-1][3]; sec = tend + (1.2 if i == "L19" else .2); sec = min(sec, 11.)
        if i == "L32": G = [n for n in G if n[0] < 2]; sec = G[-1][2] + G[-1][3] + 2.6
        x = play(G, sec); x *= 10 ** ((-25.5 - lufsish(x)) / 20); y = np.zeros(int(sec * SR)); k = int(LEAD * SR); y[k:k + len(v)] = v * 10 ** ((-20 - lufsish(v)) / 20)
        h = np.zeros_like(y)
        if i == "L19" and os.path.exists(HERE + "/fx/hum-src.ogg"): h = hum([n for n in G if n[0] > 1], sec, HERE + "/fx/hum-src.ogg"); h *= 10 ** ((-23.5 - lufsish(h)) / 20)
        if i == "L32":
            y2 = guitar("A2", 2.6, 1., .3); t = G[-1][2] + G[-1][3]; q = int(t * SR); n = min(len(y2), len(x) - q); x[q:q + n] += y2[:n] * .16
            h = cello_line(G, sec, t); h *= 10 ** ((-31 - lufsish(h)) / 20)
        for q_ in (x, h): q_[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR)) ** 1.5
        s = np.stack([y + h + x * 1.04, y + h + x * .96], 1); wet = np.stack([fftconvolve(s[:, c], R[:, c])[:len(s)] for c in (0, 1)], 1); parts.append(s + .2 * wet); parts.append(np.zeros((SR, 2)))
        print(i, "bar", round(an[1][0] - an[0][0], 2), "s =", round(180 / (an[1][0] - an[0][0])), "a minute; sung on", [[round(t - LEAD, 2) for t in a] for a in an], "words heard", H[i]); print("   notes (s in the take):", " ".join(f"{BARS[b % 4][k]}@{t - LEAD:.2f}" for b, k, t, d in G))
    z = np.concatenate(parts[:-1]); z *= 10 ** (-1.5 / 20) / max(1e-9, np.abs(z).max()) if np.abs(z).max() > .84 else 1
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", out], input=z.astype(np.float32).tobytes(), check=True); print(out, round(len(z) / SR, 2), "s")
