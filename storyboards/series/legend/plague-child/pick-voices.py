#!/usr/bin/env python3
# Plague child: the picked takes -> vo/Lxx.wav + .words.json (captions keep lines.json's text). python3 pick-voices.py <takes dir> <vo dir>
# pick: id: (take, cut from, cut to, gap after second, ffmpeg filter)   (seconds of the take; the words' times are shifted along)
import json, os, sys, subprocess
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__))
B = "treble=g=6:f=2600"
P = dict(L01=("L101",), L02=("L202",), L03=("L03",), L04=("L04b",), L05=("L05b",), L06=("L206",), L07=("L107",), L08=("L08",), L09=("L09",), L10=("L10b",), L11=("L11",), L12=("L212", 0, None, (.55, .95)), L13=("L113", 0, 1.03), L22=("L113", 0, 1.03),
 L14=("L214",), L15=("L15",), L16=("L16b",), L17=("L217",), L18=("L18",), L19=("L19",), L20=("L120",), L21=("L221",), L23=("L223",), L24=("L24b",), L25=("L125",), L26=("L126",), L27=("L127", 0, .235), L28=("L128",), L29=("L129",), L30=("L30b",), L31=("L231",), L32=("L132", 0, .64), L33=("L33b",), L34=("L34b", 0, None, None, B), L35=("L135",))
over = os.path.join(HERE, "pick-over.json")
if os.path.exists(over): P.update({k: tuple(v) for k, v in json.load(open(over)).items()})
text = {l[0]: l[2] for l in json.load(open(HERE + "/lines.json"))["lines"]}
for i, p in P.items():
    take, a, b, gap, f = (list(p) + [None] * 5)[:5]; a = a or 0; src = f"{SRC}/{take}.wav"
    w = json.load(open(f"{SRC}/{take}.words.json")); af = []
    if b: af += [f"atrim={a}:{b}", "asetpts=PTS-STARTPTS", f"afade=t=out:st={b - a - (.02 if i == 'L27' else .05):.3f}:d={0.02 if i == 'L27' else 0.05}"]
    elif a: af += [f"atrim={a}", "asetpts=PTS-STARTPTS", "afade=t=in:d=0.01"]
    if f: af += [f, "loudnorm=I=-16:TP=-2"]
    af += ["aresample=44100"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", ",".join(af), "-ac", "1", "-ar", "44100", f"{OUT}/{i}.wav"], check=True)
    w = [[x, max(0, s - a), e - a] for x, s, e in w if s >= a - .05 and (not b or s < b - .05)]
    if gap:   # a real silence of gap[1] s at gap[0]
        at, g = gap; t = f"{OUT}/{i}.t.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/{i}.wav", "-filter_complex", f"[0]atrim=0:{at},afade=t=out:st={at-.02}:d=0.02[x];[0]atrim={at},asetpts=PTS-STARTPTS[y];anullsrc=r=44100:cl=mono,atrim=0:{g}[z];[x][z][y]concat=n=3:v=0:a=1", "-ar", "44100", "-ac", "1", t], check=True); os.replace(t, f"{OUT}/{i}.wav")
        w = [[x, s + (g if s >= at - .1 else 0), e + (g if s >= at - .1 else 0)] for x, s, e in w]
    T = text[i].replace("...", "... ").split(); n = len(T)
    if len(w) > n and i in ('L13', 'L22', 'L27', 'L32'): w = w[:n]
    if len(w) == n: w = [[T[k], round(w[k][1], 3), round(w[k][2], 3)] for k in range(n)]
    else: print("WORDS differ:", i, take, [x[0] for x in w], T)
    if i == "L28": w = [["RAKE!", 0.04, 0.36]]     # one-word cuts: measured by hand
    if i == "L31": w = [["Mama.", 0.02, 0.4]]
    json.dump(w, open(f"{OUT}/{i}.words.json", "w"))
print(len(P), "takes")
