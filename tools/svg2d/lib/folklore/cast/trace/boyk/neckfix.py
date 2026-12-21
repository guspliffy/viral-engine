# Builder F, 9 Dec 2026: the ~15 px ragged skin tip where his tq neck meets Isla's collar V notch (boyk-proof-v3). His neck's lower edge is a diagonal ink line that ends in a
# skin wedge with a ragged, outline-less right edge where Isla's collar fills (a hole traced for her neck) begin. Fix: two paths appended to the tq FACE part (the wedge is part of the traced face blob, not the neck): a collar-coloured
# filler (placeholder fill #8e753a, boykOn swaps it for the body's actual collar colour) over the wedge's right half, and an ink line along its top edge continuing the diagonal.
# Coordinates in trace units (milli-H from the chin, y up), read off the H 260 render. Idempotent (re-run safe; run after any re-trace of tq):   python3 boyk/neckfix.py
import gzip, json, os
D = os.path.dirname(os.path.abspath(__file__)); fn = f"{D}/tq.json.gz"; T = json.load(gzip.open(fn))
N = T["parts"]["face"]["paths"]
keep = []; skip = False
for p in N:
    if p["fill"] == "#8e753a": skip = True; continue
    if skip: skip = False; continue
    keep.append(p)
poly = lambda pts: "M" + "L".join(f"{round(x)} {round(y)}" for x, y in pts) + "Z"
A, B = (-76.8, -55.6), (80.8, -48.5)
fill = poly([A, B, (100, -50), (100, -112), (-76.8, -112)])
w = 4.5
ink = poly([(A[0], A[1] + w), (B[0], B[1] + w), (B[0], B[1] - w), (A[0], A[1] - w)])
N[:] = keep + [{"fill": "#8e753a", "d": fill}, {"fill": T["line"] if False else "#2b140b", "d": ink}]
with gzip.open(fn, "wt") as g: json.dump(T, g, separators=(",", ":"))
print("tq face paths", len(N))
