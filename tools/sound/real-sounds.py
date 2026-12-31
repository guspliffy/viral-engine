#!/usr/bin/env python3
"""Real recordings for assets/sfx/real/, cut from FSD50K clips that their recorders put under CC0 (22 Dec 2026, Jonny:
"we could also add more sounds and effects").

  python3 tools/sound/real-sounds.py            builds every family in assets/sfx/real/picks.txt that has no files yet
  python3 tools/sound/real-sounds.py --redo door-creak wheeze    those again
  python3 tools/sound/real-sounds.py --search "creak.*door" [n]  CC0 clips whose title, tags or text match (regex)

picks.txt has one family per line: id | event | moods | max seconds | what it is | Freesound ids. Per take: the lead-in is
cut (the sound starts at 0.00), quiet tails go, places get a steady stretch with soft ends, loudest 400 ms = -18 LUFS,
peak <= -1.5 dBFS, mono 44.1 kHz ogg. Source, recorder and licence of each take go into manifest.json. A clip that is not
CC0 stops the run. FSD50K: Fonseca et al., https://zenodo.org/records/4060432 (the collection CC BY 4.0, each clip its own).
"""
import concurrent.futures as cf, csv, io, json, os, re, subprocess, sys, zipfile
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
OUT = os.path.join(ROOT, "assets/sfx/real"); CACHE = os.environ.get("FSD_CACHE", os.path.join(ROOT, "out/fsd50k"))
SR, CC0 = 44100, "http://creativecommons.org/publicdomain/zero/1.0/"
ZEN = "https://zenodo.org/api/records/4060432/files/%s/content"
WAV = "https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/%s/%s.wav"

def curl(url, path):
    if not (os.path.exists(path) and os.path.getsize(path) > 2000):
        subprocess.run(["curl", "-sfL", "--retry", "3", "-m", "120", "-o", path, url], check=True)
    return path

def clips():
    """id -> {title, description, tags, license, uploader, split} of every CC0 clip."""
    os.makedirs(CACHE, exist_ok=True); out = {}
    z = zipfile.ZipFile(curl(ZEN % "FSD50K.metadata.zip", f"{CACHE}/metadata.zip"))
    for split in ("dev", "eval"):
        for k, v in json.loads(z.read(f"FSD50K.metadata/{split}_clips_info_FSD50K.json")).items():
            if v["license"] == CC0: out[k] = {**v, "split": split}
    return out

def picks():
    rows = []
    for l in open(f"{OUT}/picks.txt"):
        if l.strip() and l[0] != "#":
            i, ev, mood, sec, says, ids = [x.strip() for x in l.split("|")]
            rows.append(dict(id=i, event=ev, moods=mood.split(), max=float(sec), says=says, ids=ids.split()))
    return rows

def read(p, af="highpass=f=45"):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)

def env(x, hop=441):
    n = max(1, len(x) // hop); y = x[:n * hop].reshape(n, -1) if len(x) >= hop else x[None]
    return 20 * np.log10(np.sqrt((y ** 2).mean(1)) + 1e-9)          # dB per 10 ms

def cut(x, sec, place):
    e = env(x); peak = np.percentile(e, 99.5); floor = np.percentile(e, 8); n = int(sec * 100)
    if place:                                                       # the steadiest stretch
        if len(e) > n:
            a = min(range(0, len(e) - n, 20), key=lambda i: e[i:i + n].std() + .3 * (e[i:i + n].max() - np.median(e[i:i + n])))
            x = x[a * 441:(a + n) * 441]
        return x, .35, min(.6, len(x) / SR / 4)
    on = np.flatnonzero(e > max(peak - 32, min(floor + 9, peak - 14)))
    if len(e) > n:                                                  # the stretch with most going on, begun on an onset
        c = np.cumsum(np.r_[0, 10 ** (np.clip(e, peak - 32, peak) / 20)])
        starts = [i for i in on if i == 0 or i - 1 not in set(on[max(0, np.searchsorted(on, i) - 1):np.searchsorted(on, i)])] or [int(on[0])]
        a = max(starts, key=lambda i: c[min(len(e), i + n)] - c[i])
        b = min(len(e), a + n)
    else: a, b = int(on[0]), len(e)
    last = on[(on >= a) & (on < b)][-1]
    return x[max(0, a * 441 - 220):min(len(x), min(b, last + 30) * 441)], .004, min(.25, (min(b, last + 30) - a) / 400)

def loud(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-v", "verbose", "-i", p, "-af", "apad=pad_dur=0.5,ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return max([float(m) for m in re.findall(r"M:\s*(-?[\d.]+)", r)] or [-70])

def write(x, p, target=-18.0):
    w = lambda y, q: subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", *(["-c:a", "libvorbis", "-q:a", "4"] if q.endswith(".ogg") else []), q], input=y.astype(np.float32).tobytes(), check=True)
    w(x, p + ".wav"); g = min(10 ** ((target - loud(p + ".wav")) / 20), 10 ** (-1.6 / 20) / (np.abs(x).max() + 1e-9)); os.remove(p + ".wav")
    w(x * g, p)

def make(job):
    f, k, i, c = job; name = f"{f['id']}/{f['id']}-{k + 1:02d}.ogg"; p = f"{OUT}/{name}"; os.makedirs(os.path.dirname(p), exist_ok=True)
    x = read(curl(WAV % (c["split"], i), f"{CACHE}/{i}.wav")); e = env(x)
    y, fi, fo = cut(x, f["max"], "place" in f["moods"]); a, b = int(fi * SR), int(fo * SR)
    y = y.copy(); y[:a] *= np.linspace(0, 1, a); y[-b:] *= np.linspace(1, 0, b) ** 1.5; write(y, p)
    return dict(file=name, sec=round(len(y) / SR, 2), noise=round(float(np.percentile(e, 99.5) - np.percentile(e, 8)), 1),
                source=f"https://freesound.org/s/{i}/", by=c["uploader"], title=c["title"])

def main():
    a = sys.argv[1:]; C = clips()
    if a and a[0] == "--search":
        hit = [(k, v) for k, v in C.items() if re.search(a[1], v["title"] + " " + " ".join(v["tags"]) + " " + (v["description"] or ""), re.I)]
        for k, v in hit[:int(a[2]) if len(a) > 2 else 40]: print(k, v["uploader"], "|", v["title"][:60], "|", re.sub(r"<[^>]+>|\s+", " ", v["description"] or "")[:110])
        return print(len(hit), "matches")
    mp = f"{OUT}/manifest.json"; old = {s["id"]: s for s in json.load(open(mp))["sounds"]} if os.path.exists(mp) else {}
    P = picks(); redo = set(a[1:]) if a and a[0] == "--redo" else set()
    for f in P:
        for i in f["ids"]:
            if i not in C: sys.exit(f"{f['id']}: clip {i} is not a CC0 clip of FSD50K")
    todo = [f for f in P if f["id"] in redo or [t["source"].split("/")[-2] for t in old.get(f["id"], {}).get("takes", [])] != f["ids"]]
    jobs = [(f, k, i, C[i]) for f in todo for k, i in enumerate(f["ids"])]; res = {}
    with cf.ThreadPoolExecutor(4) as ex:
        for j, t in zip(jobs, ex.map(make, jobs)): res.setdefault(j[0]["id"], []).append(t)
    snd = []
    for f in P:
        t = res.get(f["id"]) or old[f["id"]]["takes"]
        snd.append(dict(id=f["id"], event=f["event"], moods=f["moods"], says=f["says"], files=[x["file"] for x in t], takes=t))
    json.dump(dict(source=dict(name="FSD50K (Freesound clips checked by listeners), only its CC0 clips", url="https://zenodo.org/records/4060432",
        license="CC0 1.0 (public domain): commercial use, no credit needed", downloaded="2026-12-22", generated="tools/sound/real-sounds.py from picks.txt"), sounds=snd), open(mp, "w"), indent=1, ensure_ascii=False)
    print(len(jobs), "takes made,", len(snd), "families,", sum(len(s["files"]) for s in snd), "takes in all")
if __name__ == "__main__": main()
