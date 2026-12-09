# Fable fix pass on the M1 (Mama + shawl) traces, 9 Dec 2026 (reports3/d2-mama-shawl.md). Idempotent: re-run after trace_vt.py regenerates a view.
#   python3 mama-shawl-clean.py
# 1. strays: tiny dark ink dashes/dots in the skirts and the shawl (found with a path-index render; matched by view + part + fill + bbox, not index)
# 2. shawl dither: non-ink flecks under FLECK px (x4 sheet px) are the upscaler's dot grid; painted in the shawl's main colour so the longer irregular fabric strokes stay
# 3. patches added as new parts: back "neckP" (0.07 H of neck between the bun and the shawl), (tq collar V, Fable 8: tried a skin wedge cut into the crossed shawl: reads as a spike, dropped; OPEN)
import gzip, json, re, os, shutil
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mama-shawl")
BAK = "/mnt/project-files/base-folklore/kelpie-cast/prep/mama-shawl-orig"
os.makedirs(BAK, exist_ok=True)
FLECK = 22
# (view, part, (xmin, ymin, xmax, ymax)) in x4 sheet-crop px; every path of that part whose bbox lies inside the window is dropped (the outline path, path 0, is never touched)
KILL = [
  ("back", "skirt", (300, 1540, 660, 1600)),      # dashes in the skirt
  ("back", "skirt", (685, 2494, 692, 2502)),      # lower dot
  ("back", "skirt", (115, 1948, 122, 1959)),
  ("kneel", "shawl", (380, 1, 1000, 100)),        # tick above the bun (y up, H units x1000 handled below)
  ("embrace", "skirt", (210, 1520, 680, 1960)),   # scratch lines, left
  ("kneel", "skirt", (285, 1478, 293, 1490)), ("kneel", "skirt", (619, 1368, 632, 1376)), ("kneel", "skirt", (938, 1555, 998, 1584)),
  ("kneel", "skirt", (750, 2038, 768, 2047)), ("kneel", "skirt", (229, 1999, 511, 2037)), ("kneel", "skirt", (938, 2054, 1230, 2080)),
]
def MAIN(T, part='shawl'):
    ps = T['parts'][part]['paths']; c = {}
    for p in ps:
        if not re.match(r'#[23]', p['fill']): c[p['fill']] = c.get(p['fill'], 0) + len(p['d'])
    return max(c, key=c.get)
def bbox_px(T, d):
    n = [int(x) for x in re.findall(r"-?\d+", d)]; xs, ys = n[0::2], n[1::2]; o, H = T["origin"], T["Hpx"]
    return (o[0] + min(xs) / 1000 * H, o[1] - max(ys) / 1000 * H, o[0] + max(xs) / 1000 * H, o[1] - min(ys) / 1000 * H)
def inside(b, w): return b[0] >= w[0] and b[2] <= w[2] and b[1] >= w[1] and b[3] <= w[3]
def mp(T, x, y): return round((x - T["origin"][0]) / T["Hpx"] * 1000), round((T["origin"][1] - y) / T["Hpx"] * 1000)
def poly(T, pts, curve=False):   # crop px polygon -> packed path (milli-H)
    q = [mp(T, *p) for p in pts]; return "M" + "L".join(f"{x} {y}" for x, y in q) + "Z"
def grow(pts, k):   # grow a convex-ish polygon by k px about its centroid (ink outline)
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    return [(cx + (x - cx) * (1 + k / max(1, ((x - cx) ** 2 + (y - cy) ** 2) ** .5)), cy + (y - cy) * (1 + k / max(1, ((x - cx) ** 2 + (y - cy) ** 2) ** .5))) for x, y in pts]
for v in ["tq", "back", "kneel", "mouth", "embrace"]:
    f = os.path.join(D, v + ".json.gz"); b = os.path.join(BAK, v + ".json.gz")
    if not os.path.exists(b): shutil.copy(f, b)
    T = json.load(gzip.open(b))   # always from the untouched original: idempotent
    nk = nf = 0
    for part, P in T["parts"].items():
        keep = []
        for i, p in enumerate(P["paths"]):
            bb = bbox_px(T, p["d"]); drop = False; ink = False
            if i > 0:
                for (kv, kp, w) in KILL:
                    if kv == v and kp == part and inside(bb, w if not (kv == "kneel" and kp == "shawl") else (0, -9999, 9999, 9999)):
                        if kv == "kneel" and kp == "shawl":   # the strays: path 0 and 1 of the kneel shawl sit far above / left of the figure (y < 0.3 H above chin?)
                            continue
                        drop = kp == "shawl"; ink = kp != "shawl"   # skirt strays: the fill layers have a slit where the ink ran, so paint the ink in the skirt colour (a dropped path shows paper)
                if part == "shawl" and max(bb[2] - bb[0], bb[3] - bb[1]) < FLECK and not re.match(r"#[23]", p["fill"]): p = dict(p, fill=MAIN(T)); nf += 1   # recoloured, not dropped: a dropped fleck can leave a hole in the layer below
            if ink: p = dict(p, fill=MAIN(T, part)); nk += 1
            if drop: nk += 1
            else: keep.append(p)
        P["paths"] = keep
    if v in ("back", "kneel", "embrace"):   # hairline seams: the repainted ink slits leave paper showing through anti-aliased gaps between the fill layers (light lines in the skirt, Builder F 9 Dec); a solid under-fill of the skirt (outer contour of its biggest main fill, painted just above the ink silhouette) closes them
        P = T["parts"]["skirt"]["paths"]; mf = MAIN(T, "skirt"); big = max((q for q in P if q["fill"] == mf), key=lambda q: len(q["d"]))
        P.insert(1, {"fill": mf, "d": "M" + big["d"].split("M")[1]})   # after path 0 (the ink silhouette); the outer contour of the biggest main-colour fill (inset from the ink)
    if v == "kneel":   # the two strays in the kneel shawl (tick above the bun, dot left of the head): first two paths, fill ink, tiny
        P = T["parts"]["shawl"]["paths"]
        T["parts"]["shawl"]["paths"] = [p for p in P if not (p["fill"] == "#2f1914" and len(p["d"]) < 400 and bbox_px(T, p["d"])[3] < 330)]
    if v == "back":   # back shawl blotches (Fable 9 Dec fix 3, "pale blotches" at small size): the big shade patches (#75614b over 44 px, #65432e) are pulled toward the main shawl colour so the fabric reads as an even fine fleck as on the sheet; the small flecks stay
        for p in T["parts"]["shawl"]["paths"]:
            if p["fill"] == "#65432e": p["fill"] = "#7a6750"
            elif p["fill"] == "#75614b" and max(bbox_px(T, p["d"])[2] - bbox_px(T, p["d"])[0], bbox_px(T, p["d"])[3] - bbox_px(T, p["d"])[1]) >= 44: p["fill"] = "#7c6a53"
    if v == "back":   # own bun (Fable 9 Dec fix 1): the traced ink layer has one solid dark blotch at the bottom of the bun (nape shadow merged with the knot gaps, no sheet knots drawn there); a knot-shadow brown patch (contour of that blob, eroded so the bun outline stays) is put right above the ink path, under the knot fills
        BLOTCH = [(658, 483), (654, 480), (631, 490), (605, 492), (598, 485), (601, 474), (597, 471), (576, 482), (563, 484), (562, 490), (564, 497), (541, 520), (532, 523), (526, 517), (526, 499), (529, 492), (536, 491), (540, 487), (540, 481), (536, 480), (529, 485), (526, 493), (518, 494), (502, 503), (486, 507), (484, 510), (484, 519), (478, 530), (479, 532), (483, 532), (499, 542), (505, 550), (539, 554), (556, 551), (561, 552), (584, 536), (603, 514), (634, 506), (648, 496), (657, 487)]
        T["parts"]["headx"]["paths"].insert(1, {"fill": "#6f3321", "d": poly(T, BLOTCH)})
    if v == "back":   # neck patch: 0.07 H of neck between the bun (donor, sunk) and the shawl; the shape is the sheet's neck (shadowed skin, ink outline)
        sk = [(408, 585), (578, 585), (578, 628), (566, 648), (528, 658), (490, 661), (452, 658), (420, 648), (408, 628)]
        T["parts"]["neckP"] = {"paths": [{"fill": T["line"], "d": poly(T, grow(sk, 9))}, {"fill": "#d9915c", "d": poly(T, sk)}]}
        T["order"] = [n for n in T["order"] if n != "neckP"] + ["neckP"]
    print(v, "dropped", nk, "(flecks", nf, ")")
    # re-write: unpacked paths are strings here (this script works on the packed json)
    with gzip.open(f, "wt") as g: json.dump(T, g, separators=(",", ":"))
