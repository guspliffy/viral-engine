#!/usr/bin/env python3
"""Pick the draft-2 orchestral beds and the dawn birds from the raw soundgen takes, without ears (CLAP).
  ~/.cache/viral-engine/soundgen/venv/bin/python storyboards/series/legend/hachishakusama/hs-pick-orch.py out/legend-hachi/raw
Jonny 30 Nov: "the scary humming is a bit annoying, I'd rather have orchestra-like music in scary scenes". Each cue id hs-orch-* has 2 prompts x 3 seeds
(engine/soundgen/recipes-hachi.json, made by generate.py). Every take is scored by CLAP: similarity to the cue's label MINUS its similarity to the closest of
"synth pad, drone, electronic, hum ..." (pick.Clap.probs); the best take is written whole (20 ms fades, -16 LUFS, peak <= -1.5 dB) to
assets/music/ai/<id>/<id>-pick.ogg. The birds (ambience, whole take) go to assets/sfx/ai/hs-birds-morning/hs-birds-morning-01.wav.
The scores of all takes are written to storyboards/series/legend/hachishakusama/hs-orch-picks.json."""
import json, os, sys, subprocess, tempfile
import numpy as np, librosa, soundfile as sf, pyloudnorm as pyln
sys.path.insert(0, "engine/soundgen")
from pick import Clap, SR

RAW = sys.argv[1] if len(sys.argv) > 1 else "out/legend-hachi/raw"
AGAINST = ["a synthesizer pad", "a sustained drone", "electronic music", "a humming tone", "a choir humming", "a single held note", "people talking"]
CUES = {
    "hs-orch-open": "a live string orchestra playing tremolo strings with dissonant violins in a horror film score",
    "hs-orch-hat": "a sudden string cluster swell from a live orchestra in a horror film",
    "hs-orch-night": "pizzicato strings and col legno in a sparse suspense orchestra",
    "hs-orch-salt": "low brass and a timpani roll swelling in a dark orchestral film score",
    "hs-orch-van": "an orchestral chase with a low string ostinato, timpani and rising brass",
    "hs-orch-end": "low brass and strings swell with a slow downward string glissando",
}
BIRDS = ("hs-birds-morning", "real wild birds singing outdoors at dawn", ["synthesised chirps", "electronic beeping", "a synthesizer", "people talking", "a steady hum", "wind noise"])
clap, meter, report = Clap(), pyln.Meter(SR), {}

REC = {r["id"]: r for r in json.load(open("engine/soundgen/recipes-hachi.json"))["sfx"] + json.load(open("engine/soundgen/recipes-hachi.json"))["music"]}
def takes(rid):   # only takes of the recipe's current seeds (an old seed of a replaced recipe is ignored)
    d = os.path.join(RAW, rid)
    return sorted(f for f in os.listdir(d) if f.endswith(".wav") and int(f.split("-s")[1][:-4]) in REC[rid]["seeds"]) if os.path.isdir(d) else []

for rid, label in CUES.items():
    rows = []
    for f in takes(rid):
        y, _ = librosa.load(os.path.join(RAW, rid, f), sr=SR, mono=False)
        y = y.T if y.ndim == 2 else np.stack([y, y], 1)
        rows.append((float(clap.probs([y.mean(1)[: 10 * SR]], label, AGAINST)[0]), f, y))
    if not rows: print(rid, "no takes"); continue
    rows.sort(key=lambda r: -r[0]); p, f, y = rows[0]
    n = int(0.02 * SR); y = y.copy(); y[:n] *= np.linspace(0, 1, n)[:, None]; y[-n:] *= np.linspace(1, 0, n)[:, None]
    y = y * 10 ** ((-16 - meter.integrated_loudness(y)) / 20); pk = np.abs(y).max()
    if pk > 10 ** (-1.5 / 20): y *= 10 ** (-1.5 / 20) / pk
    os.makedirs(f"assets/music/ai/{rid}", exist_ok=True); out = f"assets/music/ai/{rid}/{rid}-pick.ogg"
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        sf.write(t.name, y, SR, subtype="PCM_16")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", t.name, "-c:a", "libvorbis", "-q:a", "6", out], check=True)
    report[rid] = dict(picked=f, file=out, durationSec=round(len(y) / SR, 2), clap=round(p, 3), all={r[1]: round(r[0], 3) for r in rows})
    print(rid, "picked", f, round(p, 3), "of", [(r[1], round(r[0], 3)) for r in rows])

rid, label, against = BIRDS
rows = []
for f in takes(rid):
    y, _ = librosa.load(os.path.join(RAW, rid, f), sr=SR, mono=True)
    rows.append((float(clap.probs([y[: 10 * SR]], label, against)[0]), f, y))
if rows:
    rows.sort(key=lambda r: -r[0]); p, f, y = rows[0]
    n = int(0.02 * SR); y = y.copy(); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); y = y / (np.abs(y).max() or 1) * 10 ** (-1 / 20)
    os.makedirs(f"assets/sfx/ai/{rid}", exist_ok=True); out = f"assets/sfx/ai/{rid}/{rid}-01.wav"
    sf.write(out, y, SR, subtype="PCM_16")
    report[rid] = dict(picked=f, file=out, durationSec=round(len(y) / SR, 2), clap=round(p, 3), all={r[1]: round(r[0], 3) for r in rows})
    print(rid, "picked", f, round(p, 3), "of", [(r[1], round(r[0], 3)) for r in rows])
json.dump(report, open("storyboards/series/legend/hachishakusama/hs-orch-picks.json", "w"), indent=1)
