# limbs.py <view> : traced <dir>/<view> limbs rows (y: [cx, width] in H) per part, thinned, to read joints from; + head/neck keys
import gzip, json, sys
d = json.load(gzip.open(sys.argv[2] + "/" + sys.argv[1] + ".json.gz", "rt")); print("Hpx", d["Hpx"], "origin", d["origin"], "crownH", d["crownH"], "eyes", d.get("eyes"), "mouth", d.get("mouth"))
for n, r in d.get("limbs", {}).items():
    ks = sorted(r, key=float); print(n, " ".join(f"{k}:{r[k][0]}/{r[k][1]}" for k in ks[::2]))
