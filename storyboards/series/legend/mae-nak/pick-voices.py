#!/usr/bin/env python3
# Mae Nak: the picked takes -> vo/Lxx.wav + .words.json (captions keep lines.json's text). python3 pick-voices.py <takes dir> <vo dir>
# pick: id: (take, word start and end times heard in the take, brighten?). The voice lines of one role stay on one voice; times were measured with whisper on the take itself.
import json, os, sys, subprocess
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__))
B = "treble=g=6:f=2600"
P = dict(
 L01=("L01", [0, .22, .46, .62, .86, 1.06, 1.28, 1.5]), L02=("L202", [0, .2, .34, .46, .78, 1.04, 1.24]),
 L03=("L103", [0, .08, .24, .48, .66, .82, 1.06, (1.4, 1.8), 1.98, 2.18, 2.44, 2.84, 3.02, (3.38, 3.96), 4.1, (4.66, 5.04), (5.34, 5.78), 5.96, 6.1, 6.55]),
 L04=("L104", [0, (.3, .82), 1.14, 1.34, 1.75]), L05=("L105", [0, (.4, .5), .96, 1.14, (1.36, 1.8), 1.92, 2.3, (2.66, 3.1), 3.26, 3.44, 3.68, 3.9, 4.3]),
 L06=("L206", [0, .18, .34, .44, (.74, .94), 1.02, 1.26, 1.62, 1.78, 1.96, 2.2]), L07=("L207", [0, .1, .2, .3, .56, .92], B), L08=("L108", [0, .08, (.36, .86), 1.14, 1.32, 1.6]),
 L09=("L09", [0, .12, (.5, .9), 1.22, 1.52, 1.86, 2.1, 2.38, 2.9, (3.1, 3.4), 3.86, 4.14, 4.22, 4.55]), L10=("L210", [0, (.2, .3), .5, .68, 1.18]), L11=("L11", [.03, .14, .38]),
 L13=("L113", [0, .14, .2, (.5, .72), .82, 1.06, 1.34, 1.5, 1.8]), L14=("L14", [0, (.3, .68), .84, 1.25]), L15=("L15", [0, .14, .38, .56, .78, 1.15]),
 L16=("L216", [0, .18, .32, (.52, .82), .96, 1.28, 1.5, 1.82, 2.1, 2.47]), L17=("L17", [0, .08, .2, .34, .56, .82, .98, 1.28, 1.44, 1.85]),
 L18=("L18", [0, .12, .36, .56, (.9, 1.5), 1.64, 1.9, (2.35, 3.16), 3.42, 3.52, 3.75]), L19=("L119", [.03, .18, .3, (.66, .86), 1.0, 1.12, 1.28, 1.55]),
 L20=("L220", [.02, .3, .5, .64, .95]), L21=("L121", [0, .1, .64]), L22=("L22", [0, .24, (.6, 1.1), 1.38, 1.64, 1.92, 2.35]), L23=("L123", [0, .1, .42, .66]),
 L24=("L24", [0, .1, (.4, .78), .96, 1.2, 1.64], B), L25=("L125", [0, .14, .5]), L26=("L126", [0, .1, .26, .52, .88, 1.06, 1.26, 1.5]), L27=("L127", [0, .12, .72]))
text = {l[0]: l[2] for l in json.load(open(HERE + "/lines.json"))["lines"]}
assert set(text) == set(P), set(text) ^ set(P)
for i, p in P.items():
    af = ["highpass=f=60"] + ([p[2]] if len(p) > 2 else []) + ["loudnorm=I=-16:TP=-2", "aresample=44100"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{SRC}/{p[0]}.wav", "-af", ",".join(af), "-ac", "1", "-ar", "44100", f"{OUT}/{i}.wav"], check=True)
    T = text[i].split(); m = [t if isinstance(t, tuple) else (t, t) for t in p[1]]   # (end of one word, start of the next)
    if len(T) != len(m) - 1: print("WORDS differ:", i, len(T), len(m) - 1, text[i]); continue
    json.dump([[T[k], m[k][1], m[k + 1][0]] for k in range(len(T))], open(f"{OUT}/{i}.words.json", "w"))
print(len(P), "takes")
