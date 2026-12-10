# python3 trace/calum-c2/gen_seeds.py  -> trace/calum-c2-seeds.json (views from views.py; src = C2-x4p.png made by prep.py paper)
import json, os
CAST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")) + "/"
base = {"lineGrow": 0, "inkL": 20, "freckles": False, "seedScale": 4, "clipTop": 0}
V = {}
def view(name, box, seeds, order, Hpx=425, **kw):
    v = dict(base); v.update(kw); v["box"] = box; v["Hpx"] = Hpx
    v["seeds"] = {k: [[round(x), round(y)] for x, y in pts] for k, pts in seeds.items()}; v["order"] = order; V[name] = v
exec(open(os.path.dirname(os.path.abspath(__file__)) + "/views.py").read())
json.dump({"sheet": "/mnt/project-files/base-folklore/sheets/kelpie/C2.png", "src": "/mnt/project-files/base-folklore/sheets/kelpie/C2-x4p.png", "srcScale": 4, "limbMax": 3.8, "views": V}, open(CAST + "trace/calum-c2-seeds.json", "w"), indent=0)
print("views", list(V))
