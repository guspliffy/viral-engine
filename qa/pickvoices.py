#!/usr/bin/env python3
"""The picked voice takes of a film -> the vo/ folder make-timing.py reads (28 Dec 2026, Yuki-onna "Hold my baby").
Why: a line of one or two words ("Papa?") comes out of the voice tool dull or cut off. Read inside a longer sentence it is alive, and
the silence round it lets it be cut out clean. The girl's four "Papa" lines needed a second voice run (~25 min) before that was known.
So put both into the FIRST run: the short line, and a sentence of the same mood that holds it between pauses ("It's so dark. Papa? I'm here!").
  python3 qa/pickvoices.py --show <takes dir> L614 L628       every stretch of sound in a take: start, end, loudness (0-1)
  python3 qa/pickvoices.py <lines.json> <picks.json> <takes dir> <out dir>
picks.json: { "L02": "L102", "L28": ["L628", [2.82, 3.44]] }   line -> take, or take + the piece in seconds. Keys that start with _ are notes.
Whisper's word times can be 0.3 s off inside a long take: take the seconds from --show, not from words.json.
FAIL when a cut starts or ends inside sound, when a take is missing, or when a line has no pick. Words = the script's words; run
tools/svg2d/wordcheck.mjs <out dir> --fix afterwards. Standard library only."""
import array, json, math, os, shutil, sys, wave

STEP, QUIET, EDGE = 0.01, 0.06, 0.02     # seconds per level value; quiet = under 6 % of the loudest; what counts as the edge of a cut

def read(path):
    with wave.open(path) as w:
        if w.getsampwidth() != 2: raise SystemExit(f"FAIL {path}: not a 16 bit wav")
        a = array.array("h"); a.frombytes(w.readframes(w.getnframes())); return a, w.getframerate(), w.getnchannels()

def levels(a, rate, ch):
    n = int(rate * STEP) * ch; e = [math.sqrt(sum(v * v for v in a[i:i + n]) / n) for i in range(0, len(a) - n + 1, n)]; top = max(e, default=0) or 1
    return [v / top for v in e]

def stretches(lv, gap=0.06):
    out = []
    for i, v in enumerate(lv):
        if v < QUIET: continue
        if out and (i - out[-1][1]) * STEP <= gap: out[-1][1] = i + 1; out[-1][2] = max(out[-1][2], v)
        else: out.append([i, i + 1, v])
    return [(round(s * STEP, 2), round(e * STEP, 2), round(v, 2)) for s, e, v in out]

def loud_at(lv, t):
    q = lv[max(0, int((t - EDGE / 2) / STEP)):int((t + EDGE / 2) / STEP) + 1]; return max(q, default=0)

def by_letters(want, start, end):
    tot = sum(len(w) for w in want); t, out = start, []
    for w in want: d = (end - start) * len(w) / tot; out.append([w, round(t, 3), round(t + d, 3)]); t += d
    return out

def pick(lines, picks, src, out):
    bad = [f"{k}: no pick" for k in lines if k not in picks]; os.makedirs(out, exist_ok=True)
    for k, v in picks.items():
        if k.startswith("_"): continue
        if k not in lines: bad.append(f"{k}: not in lines.json"); continue
        take, cut = (v + [None])[:2] if isinstance(v, list) else (v, None); wav = f"{src}/{take}.wav"; want = lines[k].split()
        if not os.path.exists(wav): bad.append(f"{k}: no take {take}"); continue
        a, rate, ch = read(wav); lv = levels(a, rate, ch)
        if cut:
            inside = [f"{t} s" for t in cut if 0 < t < len(lv) * STEP and loud_at(lv, t) >= QUIET]
            if inside: bad.append(f"{k}: the cut of {take} at {' and '.join(inside)} lies inside sound, see --show"); continue
            b = a[int(cut[0] * rate) * ch:int(cut[1] * rate) * ch]; frames = len(b) // ch; f0, f1 = int(.01 * rate), int(.02 * rate)
            for i in range(min(f0, frames)):
                for c in range(ch): b[i * ch + c] = int(b[i * ch + c] * i / f0)
            for i in range(min(f1, frames)):
                for c in range(ch): b[(frames - 1 - i) * ch + c] = int(b[(frames - 1 - i) * ch + c] * i / f1)
            with wave.open(f"{out}/{k}.wav", "wb") as w: w.setnchannels(ch); w.setsampwidth(2); w.setframerate(rate); w.writeframes(b.tobytes())
            s = stretches(levels(b, rate, ch)); words = by_letters(want, s[0][0], s[-1][1]) if s else by_letters(want, 0, frames / rate)
        else:
            shutil.copy(wav, f"{out}/{k}.wav"); W = json.load(open(f"{src}/{take}.words.json")) if os.path.exists(f"{src}/{take}.words.json") else []
            s = stretches(lv); words = [[w, q[1], q[2]] for w, q in zip(want, W)] if len(W) == len(want) else by_letters(want, s[0][0], s[-1][1])
        with open(f"{out}/{k}.words.json", "w") as f: json.dump(words, f)
    return bad

if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) > 2 and a[0] == "--show":
        for t in a[2:]: print(t, "  ".join(f"{s:.2f}-{e:.2f} ({v})" for s, e, v in stretches(levels(*read(f"{a[1]}/{t}.wav")))))
    elif len(a) == 4:
        L = json.load(open(a[0])); L = L.get("lines", L) if isinstance(L, dict) else L
        bad = pick({l[0]: l[2] for l in L}, json.load(open(a[1])), a[2], a[3])
        print("\n".join("FAIL " + b for b in bad) or f"pickvoices: PASS, {len(L)} lines -> {a[3]}"); sys.exit(1 if bad else 0)
    else: print(__doc__); sys.exit(2)
