#!/usr/bin/env python3
# Version 2 of Oiwa: python3 -I pick-voices-2.py <folder with the takes V304.wav ...> <vo folder of version 2>. Takes chosen by qa/voicenatural.py (natural, clean, pitch near the storyteller's 80 to 100 Hz).
import json, os, shutil, sys
SRC, OUT = sys.argv[1:3]; HERE = os.path.dirname(os.path.abspath(__file__)); TEXT = {l[0]: l[2] for l in json.load(open(HERE + "/../lines.json"))["lines"]}
PICK = {"L04": "V304", "L19": "V219", "L20": "V220", "L31": "V131", "L32": "V332", "L33": "V333", "L34": "V334", "L35": "V235", "L36": "V136", "L37": "V337", "L38": "V238"}
for k, v in PICK.items():
    W = json.load(open(f"{SRC}/{v}.words.json")); want = TEXT[k].split(); M = []
    for w in W:                                                   # Whisper writes "O 'Iwa" for one name
        if M and w[0].startswith("'"): M[-1][2] = w[2]
        else: M.append(list(w))
    if len(M) != len(want): sys.exit(f"{k} {v}: {len(M)} words heard, {len(want)} written")
    shutil.copy(f"{SRC}/{v}.wav", f"{OUT}/{k}.wav"); json.dump([[a, m[1], m[2]] for a, m in zip(want, M)], open(f"{OUT}/{k}.words.json", "w"))
print("ok", len(PICK))
