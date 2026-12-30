#!/usr/bin/env python3
# The takes named in picks.json -> vo/Lxx.wav + .words.json.   python3 voices.py <folder with the takes> [vo folder]
import difflib, json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1]; O = sys.argv[2] if len(sys.argv) > 2 else "/mnt/project-files/videos/folklore-legend/pied-piper-redo/real-legend/vo"; os.makedirs(O, exist_ok=True)
L = {l[0]: l[2] for l in json.load(open(HERE + "/lines.json"))["lines"]}
for i, p in json.load(open(HERE + "/picks.json")).items():
    if i[0] != "L": continue
    n, (a, b), r = p[0], p[1] if len(p) > 1 else (0, 99), p[2] if len(p) > 2 else 1.0
    f = f"atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.012" + (f",rubberband=tempo={r}:pitchq=quality" if r != 1 else "")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{A}/{n}.wav", "-af", f, "-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", f"{O}/{i}.wav"], check=True)
    W = [[w, round(max(0, s - a) / r, 3), round((e - a) / r, 3)] for w, s, e in json.load(open(f"{A}/{n}.words.json")) if (s + e) / 2 >= a - .05 and (s + e) / 2 <= b]
    T = L[i].split(); same = [x.lower().strip(".,!?") for x in T] == [x[0].lower().strip(".,!?") for x in W]; print(i, n, len(T), len(W), "" if same else f"{' '.join(x[0] for x in W)}  <-> {L[i]}")
    if not same:   # "129" -> A hundred and twenty-nine: the written words share the time of the heard ones
        k = lambda x: x.lower().strip(".,!?"); X = []
        for op, a0, a1, b0, b1 in difflib.SequenceMatcher(None, [k(x) for x in T], [k(w[0]) for w in W], False).get_opcodes():
            if op == "equal": X += [[T[a0 + q], *W[b0 + q][1:]] for q in range(a1 - a0)]
            elif a1 > a0: s0 = W[b0][1] if b0 < b1 else (X[-1][2] if X else W[0][1]); s1 = W[b1 - 1][2] if b0 < b1 else (W[b1][1] if b1 < len(W) else s0 + .2); tot = sum(len(x) for x in T[a0:a1]); c = 0; [X.append([x, round(s0 + (s1 - s0) * sum(len(y) for y in T[a0:a0 + q]) / tot, 3), round(s0 + (s1 - s0) * sum(len(y) for y in T[a0:a0 + q + 1]) / tot, 3)]) for q, x in enumerate(T[a0:a1])]
        W = X
    json.dump(W, open(f"{O}/{i}.words.json", "w"))
