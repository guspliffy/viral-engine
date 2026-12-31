# After trace_vt.py has run for the standing views (seeds "freckles": true): keep only the freckles that sit on the cheeks.
# The detector also finds dark specks on the nose bridge, the far ear and the collar; drop those. python3 trace/calum/fix_freckles.py
import gzip, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
for v, keep in {"front": lambda x, y: y > 2.9 and abs(x) > 0.1, "tq": lambda x, y: y > 2.9 and x < 0.4, "profile": lambda x, y: y > 2.9, "back": lambda x, y: False}.items():
    p = f"{HERE}/{v}.json.gz"; j = json.load(gzip.open(p, "rt"))
    if "freckles" in j:
        j["freckles"] = [f for f in j["freckles"] if keep(f[0], f[1])]
        if not j["freckles"]: del j["freckles"]
        gzip.open(p, "wt").write(json.dumps(j, separators=(",", ":")))
        print(v, len(j.get("freckles", [])))
