#!/usr/bin/env python3
# Final voices of The Headless Mule (new story): python3 pick-voices.py <folder with all takes L101.wav ...> <out folder>
# Take per line (chosen by qa/voicenatural.py, 27 Dec 2026). A line that was read inside a sentence is cut out in the silence round it. Words = the script's words, times from Whisper; run wordcheck.mjs --fix on the result.
import json, os, subprocess, sys, shutil, re
HERE = os.path.dirname(os.path.abspath(__file__)); SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
PICK = json.load(open(HERE + "/picks.json"))
TEXT = {l[0]: l[2] for l in json.load(open(HERE + "/../lines.json"))["lines"]}
for k, v in PICK.items():
    if k.startswith("_"): continue
    take, cut, first = (v + [None, 0])[:3] if isinstance(v, list) else (v, None, 0)
    W = json.load(open(f"{SRC}/{take}.words.json")); want = TEXT[k].split()
    if cut:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(cut[0]), "-to", str(cut[1]), "-i", f"{SRC}/{take}.wav", "-af", f"afade=t=in:d=0.01,areverse,afade=t=in:d=0.02,areverse", f"{OUT}/{k}.wav"], check=True)
        d = cut[1] - cut[0]; tot = sum(len(w) for w in want); t = 0.02; W = []
        for w in want: x = (d - 0.06) * len(w) / tot; W.append([w, round(t, 3), round(t + x, 3)]); t += x
    else:
        shutil.copy(f"{SRC}/{take}.wav", f"{OUT}/{k}.wav")
        if len(W) == len(want): W = [[w, a, b] for w, (_, a, b) in zip(want, W)]
        else:
            d = W[-1][2]; tot = sum(len(w) for w in want); t = 0.0; X = []
            for w in want: X.append([w, round(t, 3), round(t + d * len(w) / tot, 3)]); t += d * len(w) / tot
            print(k, "word count differs, laid by letters", len(W), len(want)); W = X
    json.dump(W, open(f"{OUT}/{k}.words.json", "w"))
