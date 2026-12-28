#!/usr/bin/env python3
# The Green Ribbon: the picked takes -> <vo dir>/Lxx.wav + .words.json (captions keep lines.json's text). python3 pick-voices.py <takes dir> <vo dir>
# Nell: L02 and L25 are two close takes (same words, 156 and 153 Hz). Jack: the higher, younger takes. Measured with qa/voicenatural.py, nobody has heard them.
import json, os, sys, shutil
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__))
P = dict(L01="L101", L02="L102", L03="L103", L04="L04", L05="L105", L06="L06", L07="L07", L08="L08", L09="L209", L10="L210", L11="L11", L12="L112", L13="L13", L14="L14", L15="L215", L16="L16", L17="L17", L18="L118", L19="L119", L20="L120", L21="L121", L22="L122", L23="L223", L24="L224", L25="L125")
over = os.path.join(HERE, "pick-over.json")
if os.path.exists(over): P.update(json.load(open(over)))
text = {l[0]: l[2] for l in json.load(open(HERE + "/lines.json"))["lines"]}
for i, k in P.items():
    shutil.copy(f"{SRC}/{k}.wav", f"{OUT}/{i}.wav"); w = json.load(open(f"{SRC}/{k}.words.json")); T = text[i].split()
    w = [q for x, a, b in w for q in ([["two", a, (a + b) / 2], ["hundred", (a + b) / 2, b]] if x == "200" else [[x, a, b]])]
    if len(w) == len(T): w = [[T[n], w[n][1], w[n][2]] for n in range(len(T))]
    else: print("WORDS differ:", i, k, [x[0] for x in w], T)
    json.dump(w, open(f"{OUT}/{i}.words.json", "w"))
print(len(P), "takes")
