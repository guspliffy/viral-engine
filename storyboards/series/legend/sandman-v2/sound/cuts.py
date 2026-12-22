#!/usr/bin/env python3
"""Beds that pick.py can't cut (no single event in them): steady windows of the raw takes, crossfaded into a loop, and the sleeping breaths.
    python3 storyboards/series/legend/sandman-v2/sound/cuts.py RAW_DIR      (RAW_DIR of engine/soundgen/generate.py; run after pick.py)
Writes assets/sfx/ai/s2-sand, s2-larks, s2-sleep + their manifest entries."""
import json, os, subprocess, sys, wave
import numpy as np
ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + "/../../../../.."); OUT = ROOT + "/assets/sfx/ai"; RAW = sys.argv[1]; SR = 44100
def load(i, take, a, b): return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-ss", str(a), "-to", str(b), "-i", f"{RAW}/{i}/{take}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32).astype(float)
def even(x, win=.6):   # hold a hiss at one level: the raw takes swell and sink
    n = int(win * SR) // 2; c = np.cumsum(np.pad(x, (n + 1, n), "reflect") ** 2); e = np.sqrt((c[2 * n:] - c[:-2 * n])[:len(x)] / (2 * n)); return x * (np.median(e) / np.maximum(e, 1e-5)).clip(.3, 3)
def still(x):   # the model leaves thin steady whistles in every hiss (11.7, 11.4, 9.8 kHz ...): pull each bin down to its neighbourhood
    n, h = 8192, 2048; w = np.hanning(n); y = np.pad(x, n); F = [np.fft.rfft(y[i:i + n] * w) for i in range(0, len(y) - n, h)]; d = 10 * np.log10(np.mean(np.abs(F) ** 2, 0) + 1e-12); k = 28
    g = 10 ** (-np.maximum(0, d - np.array([np.median(d[max(0, i - k):i + k + 1]) for i in range(len(d))]) - 1.5) / 20); o = np.zeros(len(y))
    for j, f in enumerate(F): o[j * h:j * h + n] += np.fft.irfft(f * g, n) * w
    return o[n:n + len(x)] / 1.5
def chain(parts, x=.35):   # equal-power crossfades, last into first = a loop
    m = int(x * SR); w = np.sin(np.linspace(0, np.pi / 2, m)); y = parts[0]
    for q in parts[1:]: y = np.concatenate([y[:-m], y[-m:] * w[::-1] + q[:m] * w, q[m:]])
    y[:m] = y[:m] * w + y[-m:] * w[::-1]; return y[:-m]
CUT = {"s2-sand": (True, [[("p0-s3101", 3.2, 8.6), ("p0-s3102", 3.6, 8.4)], [("p0-s3102", 3.4, 8.2), ("p0-s3101", 3.0, 8.0)]]),
       "s2-larks": (False, [[("p1-s3171", 1.25, 9.0)], [("p0-s3171", 1.25, 5.1), ("p0-s3171", 8.0, 9.2)]]),
       "s2-sleep": (None, [[("p0-s3251", 6.5, 8.6)], [("p1-s3251", 1.8, 4.0)], [("p1-s3251", 6.5, 8.6)]])}
rec = {r["id"]: r for r in json.load(open(ROOT + "/engine/soundgen/recipes-sandman-v2.json"))["sfx"]}; mp = OUT + "/manifest.json"; raw = open(mp).read(); man = json.loads(raw); TAIL = "\n" if raw.endswith("\n") else ""
lic = next(s["license"] for s in man["sounds"] if s["id"] == "sand-hiss")
for i, (lvl, takes) in CUT.items():
    files, rows = [], []; os.makedirs(f"{OUT}/{i}", exist_ok=True); [os.remove(f"{OUT}/{i}/{f}") for f in os.listdir(f"{OUT}/{i}")]
    for k, t in enumerate(takes, 1):
        p = [load(i, *c) for c in t]; p = [q / np.sqrt((q ** 2).mean()) for q in (still(even(q)) for q in p)] if lvl else p
        y = p[0] if lvl is None else chain(p, .35 if lvl else .06); f = int(.12 * SR if lvl is None else .002 * SR)
        if lvl is None: y[:f] *= np.linspace(0, 1, f); y[-2 * f:] *= np.linspace(1, 0, 2 * f)
        y *= 10 ** (-1 / 20) / np.abs(y).max(); n = f"{i}/{i}-{k:02d}.wav"; w = wave.open(f"{OUT}/{n}", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()
        files.append(n); rows.append(dict(file=n, take="+".join(c[0] for c in t), durationSec=round(len(y) / SR, 3))); print(n, round(len(y) / SR, 2), "s")
    e = dict(id=i, kind="sfx", files=files, gain=.5, tags=rec[i]["tags"], durationSec=rows[0]["durationSec"], prompt=rec[i]["prompts"], seed=rec[i]["seeds"], model="stable-audio-3-small-sfx (sa3.cpp GGUF F16, 8 steps)", license=lic, replaces=None, takes=rows)
    man["sounds"] = [s for s in man["sounds"] if s["id"] != i] + [e]
open(mp, "w").write(json.dumps(man, separators=(",", ":"), ensure_ascii=False) + TAIL)
