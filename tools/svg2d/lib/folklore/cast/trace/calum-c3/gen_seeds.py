# Writes trace/calum-c3-seeds.json (C3-b: run 1-4 + crawl) from the views below.
#   python3 trace/calum-c3/gen_seeds.py          then   sh trace/calum-c3/run_trace.sh run1 run2 ...
# Seeds are read off the grid images of `calum-c3-prep.py grid` (shrunk to 1200 px: f = x4 crop px per display px, the unit of seedScale 4).
import json, os
CAST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")) + "/"
base = {"bgTol": 5, "lineGrow": 0, "inkL": 20, "freckles": False, "seedScale": 4, "clipTop": 0, "smoothP": {"face": 3}, "K": {"hat": 8}}
V = {}
def view(name, box, f, seeds, order, Hpx, **kw):
    v = dict(base); v.update(kw); v["box"] = box; v["Hpx"] = Hpx
    v["seeds"] = {k: [[round(x * f), round(y * f)] for x, y in pts] for k, pts in seeds.items()}
    if "cut" in kw: v["cut"] = {k: [[round(x * f), round(y * f)] for x, y in l] for k, l in kw["cut"].items()}
    v["order"] = order; V[name] = v
exec(open(os.path.join(os.path.dirname(__file__), "views.py")).read())
d = {"sheet": "/mnt/project-files/base-folklore/sheets/kelpie/C3-b.png", "src": "/mnt/project-files/base-folklore/sheets/kelpie/C3-b-x4p.png", "srcScale": 4, "limbMax": 3.8, "views": V}
json.dump(d, open(CAST + "trace/calum-c3-seeds.json", "w"), indent=0); print("views", list(V))
