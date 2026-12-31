# bbox (H units) of parts of a traced view: python3 bbox.py <file.json.gz> part,part ...
import gzip, json, re, sys
T = json.load(gzip.open(sys.argv[1], "rt"))
for n in sys.argv[2:]:
    xs = []; ys = []
    for p in T["parts"].get(n, {"paths": []})["paths"]:
        v = [int(t) / 1000 for t in re.findall(r"-?\d+", p["d"])]
        # tokens after command letters: pairs x y (cubic = 3 pairs)
        xs += v[0::2]; ys += v[1::2]
    print(n, "x", min(xs), max(xs), "w", round(max(xs) - min(xs), 3), "y", min(ys), max(ys), "h", round(max(ys) - min(ys), 3))
print({k: T[k] for k in T if k != "parts" and k != "limbs"})
