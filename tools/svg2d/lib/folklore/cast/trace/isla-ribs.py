# Bonnet ribs + brim fold as their own part ("ribs"), read straight off the sheet (the colour clusters of trace_vt thin them to faint dashes).
#   python3 isla-ribs.py [view...]   run AFTER run_isla.sh (and isla-seeds-gen.py --backing --face --redfix); adds parts["ribs"] to trace/isla/<view>.json.gz
# zone = the closed red region under the cap seeds; ribs = pixels clearly darker than the hat's median lightness inside that zone (kept 3 px off the
# silhouette outline, which the cap part already draws), grown 1 px (2x2) so they read solid.
import cv2, numpy as np, json, sys, re, os, gzip, tempfile, vtracer
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(HERE, "isla-seeds.json")))
SRC = cv2.imread(cfg["src"])
RIB = "#3a1410"
tok = re.compile(r"[MmLlCcSsQqHhVvZz]|-?(?:\d+\.?\d*|\.\d+)(?:[eE]-?\d+)?")
def parse(d, tx, ty):
    # full SVG path grammar (vtracer writes relative cubics) -> absolute M/L/C/Z in head units
    t = tok.findall(d); i = 0; out = []; cur = [0.0, 0.0]; start = [0.0, 0.0]; cmd = None
    def nums(k):
        nonlocal i; v = [float(t[i + j]) for j in range(k)]; i += k; return v
    while i < len(t):
        if re.match(r"[A-Za-z]", t[i]): cmd = t[i]; i += 1
        if cmd in "Zz": out.append(["Z"]); cur = start[:]; cmd = None; continue
        rel = cmd.islower(); C = cmd.upper(); ox, oy = (cur if rel else (0.0, 0.0))
        if C == "M":
            x, y = nums(2); cur = [x + ox, y + oy]; start = cur[:]; out.append(["M", *T(cur[0] + tx, cur[1] + ty)]); cmd = "l" if rel else "L"
        elif C == "L":
            x, y = nums(2); cur = [x + ox, y + oy]; out.append(["L", *T(cur[0] + tx, cur[1] + ty)])
        elif C == "H":
            (x,) = nums(1); cur = [x + (cur[0] if rel else 0), cur[1]]; out.append(["L", *T(cur[0] + tx, cur[1] + ty)])
        elif C == "V":
            (y,) = nums(1); cur = [cur[0], y + (cur[1] if rel else 0)]; out.append(["L", *T(cur[0] + tx, cur[1] + ty)])
        elif C == "C":
            a = nums(6); p1 = [a[0] + ox, a[1] + oy]; p2 = [a[2] + ox, a[3] + oy]; cur = [a[4] + ox, a[5] + oy]
            out.append(["C", *T(p1[0] + tx, p1[1] + ty), *T(p2[0] + tx, p2[1] + ty), *T(cur[0] + tx, cur[1] + ty)])
        elif C == "Q":
            a = nums(4); p1 = [a[0] + ox, a[1] + oy]; cur = [a[2] + ox, a[3] + oy]
            out.append(["Q", *T(p1[0] + tx, p1[1] + ty), *T(cur[0] + tx, cur[1] + ty)])
        else: raise ValueError("path command " + cmd)
    return out
def pack(cmds): return "".join(c[0] + (" ".join(str(int(round(v * 1000))) for v in c[1:]) if len(c) > 1 else "") for c in cmds)
def ribs(name):
    V = cfg["views"][name]; x0, y0, x1, y1 = V["box"]; U = 4; S = V.get("seedScale", 6.0) / U
    img = SRC[y0 * U:y1 * U, x0 * U:x1 * U]
    r = img[..., 2].astype(int); g = img[..., 1].astype(int)
    red = ((r > 2.3 * g) & (r > 80)).astype(np.uint8)
    L = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) * 100 / 255
    hat = cv2.morphologyEx(red, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, cc = cv2.connectedComponents(hat)
    ids = set()
    for k in ("cap", "hair"):
        for (sx, sy) in V["seeds"].get(k, []):
            X, Y = int(sx / S), int(sy / S)
            if red[max(0, Y - 3):Y + 4, max(0, X - 3):X + 4].any() and cc[Y, X] > 0: ids.add(cc[Y, X])
    if not ids: return None
    z = np.isin(cc, list(ids))
    inner = cv2.erode(z.astype(np.uint8), np.ones((int(V.get("ribErode", 7)), int(V.get("ribErode", 7))), np.uint8)) > 0
    rib = inner & (L < np.median(L[z]) - V.get("ribDL", 12))
    rib = cv2.morphologyEx(rib.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    nC, lb, st, _ = cv2.connectedComponentsWithStats(rib, connectivity=8)
    for i in range(1, nC):
        if st[i, 4] < 40: rib[lb == i] = 0
    # fat dark blobs (the hat's shadow side, the dark crown patch) are shading, not ribs: drop what an opening by a disc survives in
    k_ = int(V.get("ribThick", 11)); thick = cv2.morphologyEx(rib, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k_, k_)))
    rib[cv2.dilate(thick, np.ones((5, 5), np.uint8)) > 0] = 0
    nC, lb, st, _ = cv2.connectedComponentsWithStats(rib, connectivity=8)
    for i in range(1, nC):
        if st[i, 4] < 40: rib[lb == i] = 0
    if os.environ.get("RIBDBG"): cv2.imwrite(os.environ["RIBDBG"] + "/rib-" + name + ".png", np.hstack([img, cv2.cvtColor(rib * 255, cv2.COLOR_GRAY2BGR)]))
    for (cx0, cy0, cx1, cy1) in V.get("ribCut", []): rib[cy0:cy1, cx0:cx1] = 0   # 9 Dec fix 5: dark shadow wedges that land outside the coded brim outline (x4 box px)
    rib = cv2.dilate(rib, np.ones((2, 2), np.uint8))
    rib &= inner.astype(np.uint8) | cv2.dilate(inner.astype(np.uint8), np.ones((3, 3), np.uint8))
    f = os.path.join(HERE, "isla", name + ".json.gz"); d = json.load(gzip.open(f))
    cx, sole = d["origin"]; Hpx = d["Hpx"]
    h, w = rib.shape; one = np.zeros((h, w, 4), np.uint8); one[rib > 0] = (0x10, 0x14, 0x3a, 255)
    ys, xs = np.nonzero(rib); bx0, by0 = max(0, xs.min() - 4), max(0, ys.min() - 4)
    tmp = tempfile.mkdtemp(); pi = os.path.join(tmp, "p.png"); po = os.path.join(tmp, "p.svg"); cv2.imwrite(pi, one[by0:ys.max() + 5, bx0:xs.max() + 5])
    c = vtracer.Config.poster(); c.hierarchical = "cutout"; c.max_colors = 4; c.filter_speckle = 4; c.corner_threshold = 110; c.length_threshold = 6.0; c.splice_threshold = 45; c.path_precision = 2
    c.convert_file(pi, po)
    global T; T = lambda X, Y: (round((X - cx) / Hpx, 5), round((sole - Y) / Hpx, 5))
    paths = []
    for mt in re.finditer(r'<path d="([^"]+)" fill="(#[0-9A-Fa-f]{6})"(?: transform="translate\(([-\d.]+),([-\d.]+)\)")?', open(po).read()):
        dd, col = mt.group(1), mt.group(2).lower(); tx = float(mt.group(3) or 0) + bx0; ty = float(mt.group(4) or 0) + by0
        rr, gg, bb = int(col[1:3], 16), int(col[3:5], 16), int(col[5:7], 16)
        if min(rr, gg, bb) > 200 or (rr > 200 and bb > 200 and gg < 90): continue
        paths.append({"fill": RIB, "d": pack(parse(dd, tx, ty))})
    d["parts"]["ribs"] = {"paths": paths}
    if "ribs" not in d["order"]: d["order"].insert(d["order"].index("hair") + 1 if "hair" in d["order"] else len(d["order"]), "ribs")
    with gzip.open(f, "wt") as o: json.dump(d, o, separators=(",", ":"))
    print(name, "ribs", len(paths), "paths", int(rib.sum()), "px")
if __name__ == "__main__":
    for v in (sys.argv[1:] or ["front", "tq", "profile", "back", "clap", "runA", "runB", "p1", "p2", "p3", "p4"]): ribs(v)
