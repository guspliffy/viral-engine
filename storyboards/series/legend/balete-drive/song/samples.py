#!/usr/bin/env python3
"""Fetches everything the score and the mix of "Only in the mirror" play that is not in the repo (all CC0 1.0): python3 -I CLIP/song/samples.py <new folder outside the repo>
vsco/ = VSCO 2 Community Edition, vcsl/ = Versilian Community Sample Library (recorded instruments), fsd/ = Freesound recordings from FSD50K by number. About 3 GB."""
import json, os, re, subprocess, sys, zipfile
from concurrent.futures import ThreadPoolExecutor
OUT = os.path.abspath(sys.argv[1]); FSD = f"{OUT}/fsd"; os.makedirs(FSD, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__)); run = lambda *a: subprocess.run(a, check=True)
for name, repo, dirs in (("vsco", "VSCO-2-CE", ["Strings", "Percussion", "VSCO 1 Percussion"]), ("vcsl", "VCSL", ["Chordophones/Zithers/Upright Piano, Knight/Sustains"])):
    if not os.path.exists(f"{OUT}/{name}"):
        run("git", "clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", f"https://github.com/sgossner/{repo}", f"{OUT}/{name}"); run("git", "-C", f"{OUT}/{name}", "sparse-checkout", "set", *dirs); run("git", "-C", f"{OUT}/{name}", "checkout", "-q")
get = lambda url, p: os.path.exists(p) or run("curl", "-sfL", "--retry", "3", "-m", "180", "-o", p, url)
get("https://zenodo.org/api/records/4060432/files/FSD50K.metadata.zip/content", f"{FSD}/metadata.zip"); Z = zipfile.ZipFile(f"{FSD}/metadata.zip")
M = {k: {**v, "split": s} for s in ("dev", "eval") for k, v in json.loads(Z.read(f"FSD50K.metadata/{s}_clips_info_FSD50K.json")).items()}
src = open(f"{HERE}/../balete-mix.py").read() + open(f"{HERE}/score.py").read(); ids = sorted({i for i in re.findall(r"\b(\d{5,6})\b", src) if i in M})
def one(i):
    assert "publicdomain/zero" in M[i]["license"], i; get(f"https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{M[i]['split']}/{i}.wav", f"{FSD}/{i}.wav"); return f"{i}  {M[i]['title']}  by {M[i]['uploader']}"
with ThreadPoolExecutor(6) as ex: print("\n".join(ex.map(one, ids)))
