#!/usr/bin/env python3
# The words really heard in each take (faster-whisper) against the script, and their times written into <id>.words.json (30 Dec 2026: the voice run's own times were 0.2-0.9 s late).
#   /tmp/vv/bin/python tools/hear.py <vo dir>
import sys, os, json, difflib, subprocess, numpy as np
from faster_whisper import WhisperModel
V = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(H + "/../lines.json"))["lines"]; m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
n = lambda w: "".join(c for c in w.lower() if c.isalnum())
for i, who, text, *_ in L:
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{V}/{i}.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    s, _ = m.transcribe(a, word_timestamps=True, language="en"); h = [[w.word.strip(), float(w.start), float(w.end)] for x in s for w in x.words]; T = text.split()
    sm = difflib.SequenceMatcher(None, [n(w) for w in T], [n(w[0]) for w in h], autojunk=False); at = {}
    for g, a0, a1, b0, b1 in sm.get_opcodes():
        if g == "equal" or (g == "replace" and a1 - a0 == b1 - b0):
            for k in range(a1 - a0): at[a0 + k] = h[b0 + k][1:]
    miss = [T[k] for k in range(len(T)) if k not in at]; dur = len(a) / 16000; out = []
    for k, w in enumerate(T):
        if k in at: out.append([w, *at[k]]); continue
        p = max([q for q in at if q < k], default=None); q = min([q for q in at if q > k], default=None); t0 = at[p][1] if p is not None else 0; t1 = at[q][0] if q is not None else dur; c = (q if q is not None else len(T)) - (p if p is not None else -1) - 1; j = k - (p if p is not None else -1) - 1; out.append([w, t0 + (t1 - t0) * j / c, t0 + (t1 - t0) * (j + 1) / c])
    json.dump([[w, round(x, 3), round(y, 3)] for w, x, y in out], open(f"{V}/{i}.words.json", "w")); heard = " ".join(w[0] for w in h)
    print(i, f"{dur:.2f}", "OK" if [n(x) for x in T] == [n(x[0]) for x in h] else f"HEARD: {heard}  | SCRIPT: {text} | {miss}")
