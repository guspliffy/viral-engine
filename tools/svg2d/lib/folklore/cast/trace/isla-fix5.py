# Isla fix round 5 (9 Dec 2026): post-pass on trace/isla/*.json.gz (run AFTER run_isla.sh, isla-seeds-gen.py --backing --face --redfix, isla-ribs.py, isla-plaits.py).
#   python3 isla-fix5.py [view ...]     idempotent (each edit tests the path it changes); prints what it did.
# runB: dark block at the right plait root, orange halo scrap at the plait tip (handF path), nape / hair scraps (see EDITS).
import gzip, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
def box(p):
    n = [float(v) for v in re.findall(r"-?\d+\.?\d*", p["d"])]; xs, ys = n[0::2], n[1::2]
    return min(xs), min(ys), max(xs), max(ys)
def load(v): return json.load(gzip.open(os.path.join(HERE, "isla", v + ".json.gz")))
def save(v, d):
    with gzip.open(os.path.join(HERE, "isla", v + ".json.gz"), "wt") as o: json.dump(d, o, separators=(",", ":"))
def near(b, t, tol=3): return all(abs(x - y) <= tol for x, y in zip(b, t))
def recolour(d, part, fill_from, bb, fill_to):
    n = 0
    for p in d["parts"][part]["paths"]:
        if p["fill"] == fill_from and near(box(p), bb): p["fill"] = fill_to; n += 1
    return n
def drop(d, part, fill, bb):
    P = d["parts"][part]["paths"]; k = [p for p in P if p["fill"] == fill and near(box(p), bb)]
    for p in k: P.remove(p)
    return len(k)
def runB(d):
    out = []
    out.append(("braidF root block -> plait brown", recolour(d, "braidF", "#3a1c0e", (49, 2971, 278, 3130), "#6f3e23")))
    out.append(("handF orange scrap at plait tip dropped", drop(d, "handF", "#faac73", (468, 2919, 622, 3060))))
    out.append(("collar nape spike (shows through a hole in the hat) -> hat red", recolour(d, "collar", "#542b13", (-205, 3098, -56, 3187), "#bc4433")))
    return out
def tq(d):   # orange halo scrap outside the near hand's ink outline (35 units to the right of it): shows as a pale fringe beside the hand in every tq pose
    return [("tq handN halo scrap dropped", drop(d, "handN", "#fcb57c", (-184, 1539, -102, 1758)))]
EDITS = {"runB": runB, "tq": tq}
if __name__ == "__main__":
    for v in (sys.argv[1:] or EDITS):
        d = load(v); r = EDITS[v](d); save(v, d); print(v, r)
