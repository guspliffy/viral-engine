# Post-trace fixes: (1) drops the profile neck's scrap paths; (2) adds the sheet's freckles (3 per cheek) to each head's face part as small discs in the sheet's freckle colour (#ee8560, the mean of
# the sheet's freckle blobs: 241,134,95). Run after any re-trace of a view:   python3 boyk/freckles.py   (idempotent: old discs are dropped first)
# Positions: H units from the chin, y up (hand-picked from the colour blobs on the B3 sheet; shock's 3rd one is the sheet's, not detected).
import gzip, json, os
D = os.path.dirname(os.path.abspath(__file__)); FILL = "#ee8560"; R = 7   # milli-H radius (1.8 px at H 260)
FR = {
 "front": [(-.1739, .3644), (-.2459, .3594), (-.2042, .3201), (.178, .3617), (.2487, .3637), (.2155, .3208)],
 "tq": [(.1088, .4165), (.0301, .3982), (.0832, .3633), (.4485, .4563), (.4229, .4292), (.4507, .3955)],
 "profile": [(.2106, .4363), (.1291, .4228), (.1853, .386)],
 "shock": [(-.137, .3588), (-.2244, .3476), (0, 0)],
 "scream": [(-.2397, .4503), (-.3189, .4233), (-.2576, .3922)],
}
K = 0.5523
def disc(cx, cy, r):
    a = lambda x, y: f"{round(x)} {round(y)}"
    pts = [("M", cx + r, cy), ("C", (cx + r, cy + K * r), (cx + K * r, cy + r), (cx, cy + r)), ("C", (cx - K * r, cy + r), (cx - r, cy + K * r), (cx - r, cy)),
           ("C", (cx - r, cy - K * r), (cx - K * r, cy - r), (cx, cy - r)), ("C", (cx + K * r, cy - r), (cx + r, cy - K * r), (cx + r, cy))]
    s = f"M{a(cx + r, cy)}"
    for _, p1, p2, p3 in pts[1:]: s += f"C{a(*p1)} {a(*p2)} {a(*p3)}"
    return s + "Z"
for v, lst in FR.items():
    fn = f"{D}/{v}.json.gz"; T = json.load(gzip.open(fn)); ox, oy = T["origin"]; Hp = T["Hpx"]
    if v == "shock": lst = lst[:2] + [((782 - ox) / Hp, (oy - 832) / Hp)]
    if v == "profile":   # the 2 px scraps left of the profile neck (a paper-fringe fleck traced as a navy + a dark path, x -0.23..-0.19 H, y -0.06..-0.04 H below the chin)
        N = T["parts"]["neck"]["paths"]; N[:] = [p for p in N if max(int(t) for t in __import__("re").findall(r"-?\d+", p["d"])[0::2]) > -150]
    if v == "scream":   # nose: the hook is drawn in pale orange (#d8815b: x -30..26 / 25..45, y 481..553 mH) beside one brown piece, so it reads as a pink fleck; all brown (#864631) like the shock head's hook
        import re
        for p in T["parts"]["face"]["paths"]:
            n = [int(t) for t in re.findall(r"-?\d+", p["d"])]; X, Y = n[0::2], n[1::2]
            if p["fill"] == "#d8815b" and -35 <= min(X) and max(X) <= 50 and 475 <= min(Y) and max(Y) <= 560: p["fill"] = "#864631"
    P = T["parts"]["face"]["paths"]; P[:] = [p for p in P if p["fill"] != FILL]
    for (x, y) in lst: P.append({"fill": FILL, "d": disc(x * 1000, y * 1000, R)})
    with gzip.open(fn, "wt") as fh: json.dump(T, fh, separators=(",", ":"))
    print(v, len(lst), "freckles")
