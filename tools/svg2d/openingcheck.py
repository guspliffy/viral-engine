"""Opening check (1 Dec 2026, from the El Coco legend): the first seconds must not read as one image.
  python3 tools/svg2d/openingcheck.py <video.mp4> [--speed 1.12] [--until 10] [--hold 2.5] [--same 0.66] [--cuts 1.62,2.94]
Jonny's rule (30 Nov, Strigoi final): "we still have the same image over the first 8 seconds ... max hold this for
2.5 sec and then show a different angle". El Coco draft 1 met the cut count but cut between five crops of ONE roof
composition, so it still read as one image; my sheet check caught it by eye, the builder's report said "cuts every
2.5 s". This check measures both on the render:
  HOLD  a shot in the opening runs longer than --hold seconds at the posted --speed
  SAME  a shot's middle frame looks like an earlier opening shot's (correlation of 36x64 grey thumbnails >= --same; El Coco: same-composition crops 0.70-0.99, different angles <= 0.61)
Cuts are found from frame differences (10 fps samples). --cuts adds the board's own cut times (seconds of the file,
comma list; precheck.mjs passes the scene's TIMELINE): a cut between two shots of one palette (the Axeman's green
kitchen door, 1 Dec: S01a -> S02 -> S03 all dark green) moves the pixels too little to be found, and the opening was
flagged HOLD 6.38 s although it cut at 1.5, 2.8 and 4.0 s posted. Prints one line per shot and exits 1 on any HOLD or SAME.
Deterministic, ffmpeg + numpy only, ~2 s."""
import subprocess, sys
import numpy as np

a = sys.argv[1:]
if not a or a[0].startswith("-"):
    print(__doc__); sys.exit(2)
video, opt, given = a[0], {"speed": 1.12, "until": 10.0, "hold": 2.5, "same": 0.66}, []
for i in range(1, len(a) - 1, 2):
    k = a[i].lstrip("-")
    if k == "cuts": given = [float(x) for x in a[i + 1].split(",") if x.strip()]
    else: opt[k] = float(a[i + 1])
FPS, W, H = 10, 36, 64
span = opt["until"] * opt["speed"] + 1.0                       # seconds of the 1x render that cover the posted opening
raw = subprocess.run(["ffmpeg", "-v", "error", "-t", f"{span:.2f}", "-i", video, "-vf", f"fps={FPS},scale={W}:{H},format=gray",
                      "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
diff = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
found = [i + 1 for i, d in enumerate(diff) if d > max(18.0, 4 * np.median(diff))]
for t in given:                                                  # board cuts the pixels missed (same palette)
    i = round(t * FPS)
    if 0 < i < len(fr) and all(abs(i - j) > 2 for j in found): found.append(i)
cut = [0] + sorted(found) + [len(fr)]
shots = [(s, e) for s, e in zip(cut, cut[1:]) if e - s >= 2]   # ignore 1-sample flashes
def corr(x, y):
    x, y = x - x.mean(), y - y.mean(); d = np.sqrt((x * x).sum() * (y * y).sum())
    return float((x * y).sum() / d) if d else 1.0
bad, mids = 0, []
for k, (s, e) in enumerate(shots):
    t0, t1 = s / FPS / opt["speed"], e / FPS / opt["speed"]
    if t0 >= opt["until"]: break
    m = fr[(s + e) // 2]
    best = max([(corr(m, p), j) for j, p in enumerate(mids)], default=(0, -1))
    flags = []
    if t1 - t0 > opt["hold"] + 0.05: flags.append(f"HOLD {t1 - t0:.2f} s > {opt['hold']}")
    if best[0] >= opt["same"]: flags.append(f"SAME as shot {best[1] + 1} (r={best[0]:.2f})")
    bad += bool(flags)
    print(f"shot {k + 1:2d}  {t0:5.2f}-{t1:5.2f} s (posted)  {' '.join(flags) or 'ok'}")
    mids.append(m)
print(f"openingcheck: {'FAIL' if bad else 'PASS'} ({bad} flagged shot(s) in the first {opt['until']:g} s at {opt['speed']}x)")
sys.exit(1 if bad else 0)
