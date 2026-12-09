# builds trace/calum-seeds.json from display-px seeds (x0.8 scale grids of calum-prep.py) -> x4 crop px
import json, sys
CAST = "/home/user/viral-engine/tools/svg2d/lib/folklore/cast/"
S = 1.25
base = {"lineGrow": 0, "inkL": 20, "freckles": False, "seedScale": 4, "clipTop": 0}
V = {}
def view(name, box, seeds, order, Hpx=372, sc=S, cutpx=False, **kw):
    v = dict(base); v.update(kw)
    if "cut" in kw and not cutpx: v["cut"] = {k: [[round(x * sc), round(y * sc)] for x, y in l] for k, l in kw["cut"].items()}
    v["box"] = box; v["Hpx"] = Hpx
    v["seeds"] = {k: [[round(x * sc), round(y * sc)] for x, y in pts] for k, pts in seeds.items()}; v["order"] = order; V[name] = v
exec(open(CAST + "../../../../../../tmp/claude-0/-home-user/a9075cd1-053b-5396-9b47-155e06974003/scratchpad/w/views.py").read()) if False else None
exec(open(sys.argv[1]).read())
json.dump({"sheet": "/mnt/project-files/base-folklore/sheets/kelpie/C1.png", "src": "/mnt/project-files/base-folklore/sheets/kelpie/C1-x4p.png", "srcScale": 4, "limbMax": 3.8, "views": V}, open(CAST + "trace/calum-seeds.json", "w"), indent=0)
print("views", list(V))
