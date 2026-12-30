#!/usr/bin/env python3
# Every effect cut through the transcriber the voices are checked with (faster-whisper "small"): free recordings can hide a talking person.
#   out/legend-rk/venv/bin/python storyboards/series/legend/nyi-roro-kidul/sound/words.py  -> sound/words-in-effects.txt; exit 1 if words are heard
# A cut is read twice (as it is, and 12 dB louder and padded), language free. "Words" = a text with letters that the model itself takes for speech
# (no_speech_prob < .6, avg_logprob > -1.0 and not one sound repeated over and over: compression_ratio < 2.4, at least 3 different letters); anything weaker is listed as noise with what it guessed.
import os, re, subprocess, sys, zlib
import numpy as np
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); FX = HERE + "/fx"
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
def rd(p, g): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-af", f"volume={g}dB,adelay=500,apad=pad_dur=0.5", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
ONLY = sys.argv[1:]; rows = []; bad = []
for f in sorted(os.listdir(FX)):
    name = f[:-4]
    if ONLY and name not in ONLY: continue
    real, weak = [], []
    for g in (0, 12):
        segs, info = m.transcribe(rd(f"{FX}/{f}", g), beam_size=1, condition_on_previous_text=False, temperature=0.0, without_timestamps=True, max_new_tokens=40)
        for s in segs:
            t = s.text.strip()
            if not re.search(r"\w", t): continue
            (real if s.no_speech_prob < .6 and s.avg_logprob > -1.0 and s.compression_ratio < 2.4 and len(set(re.sub(r"[\W_]", "", t.lower()))) >= 3 else weak).append(f"[{info.language}] {t!r} (no_speech {s.no_speech_prob:.2f}, logp {s.avg_logprob:.2f})")
    if real: bad.append(name)
    rows.append(f"{name}: " + ("WORDS? " + "; ".join(real) if real else "no words" + (f"  (noise, guessed: {weak[0][:90]})" if weak else "")))
    print(rows[-1], flush=True)
if not ONLY: open(HERE + "/words-in-effects.txt", "w").write(f"faster-whisper small, {len(rows)} cuts in sound/fx, each read as is and +12 dB. Cuts with a text to judge: {', '.join(bad) or 'none'}\n" + "\n".join(rows) + "\n")
print("WORDS in:", bad or "none")
