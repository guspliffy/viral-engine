# Adds/refreshes the C1 key + head views of trace/calum-seeds.json from a views file (default views_keys_draft.py).
# The turnaround entries (front tq profile back) already in the json are kept as they are; only views the file names are replaced.
#   python3 trace/calum/gen_seeds.py trace/calum/views_keys_draft.py
# Seeds in the views file are x4 crop px = the labels of `calum-prep.py grid` (sc 1.0), per view the box is in SHEET px.
import json, sys, os
CAST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")) + "/"
S = 1.0
base = {"lineGrow": 0, "inkL": 20, "freckles": False, "seedScale": 4, "clipTop": 0}
V = {}
def view(name, box, seeds, order, Hpx=372, sc=S, cutpx=False, **kw):
    v = dict(base); v.update(kw)
    if "cut" in kw and not cutpx: v["cut"] = {k: [[round(x * sc), round(y * sc)] for x, y in l] for k, l in kw["cut"].items()}
    v["box"] = box; v["Hpx"] = Hpx
    v["seeds"] = {k: [[round(x * sc), round(y * sc)] for x, y in pts] for k, pts in seeds.items()}; v["order"] = order; V[name] = v
exec(open(sys.argv[1]).read())
P = CAST + "trace/calum-seeds.json"
d = json.load(open(P)); d["views"].update(V)
json.dump(d, open(P, "w"), indent=0)
print("views now", list(d["views"]))
