# Trace one view of a model sheet into rig-ready vector parts (one-off builder).
#   python3 trace_vt.py <seeds.json> <view> <out.json> [debug.png]
# needs: pip install opencv-python-headless numpy vtracer
# 1. source = the sheet enlarged 4x (Real-ESRGAN anime 6B, Jonny ok 9 Dec 2026), cropped to the view's box
# 2. parts = watershed regions grown from hand-placed seeds (seeds.json, in 6x crop px); ink lines are the walls
# 3. each part alone (everything else blanked) is vectorised by vtracer (spline mode), so every part carries its own
#    outline, shading and details exactly as the sheet draws them
# 4. coords -> head units H (crown to chin = 1): x from the legs' middle (full figure) or the chin (close-up), y UP
import cv2, numpy as np, json, sys, re, os, tempfile, vtracer
cfg = json.load(open(sys.argv[1])); V = cfg["views"][sys.argv[2]]
x0, y0, x1, y1 = V["box"]; U = cfg.get("srcScale", 4); SEED = V.get("seedScale", 6.0) / U   # seeds: 6x crop px (older views) or x4 px (seedScale 4)
img = cv2.imread(V.get("src", cfg["src"]))   # a view may name its own source ("src"), e.g. a prepped copy[y0 * U:y1 * U, x0 * U:x1 * U].copy()
h, w = img.shape[:2]
lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
bg = np.linalg.norm(lab - bgc, axis=2) < V.get("bgTol", 16)
if "clipTop" in V: bg[:V["clipTop"], :] = True   # sheet lettering above the figure
names = list(V["seeds"].keys())
# a soft floor shadow under the boots (sheet RGB, LAB tolerance, from that crop height down) is paper, by colour, so
# the soles it overlaps survive; then the floor-row rule below finds no full rows
if "floorShadow" in V:
    fs = V["floorShadow"]; sc_ = cv2.cvtColor(np.uint8([[fs["rgb"][::-1]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    rows_ = np.arange(h)[:, None] >= fs.get("below", 0.85) * h
    bg |= rows_ & (np.linalg.norm(lab - sc_, axis=2) < fs.get("tol", 14))
# the sheet's floor line under a standing figure: rows near the bottom that run across the whole crop
if any(n.startswith("boot") for n in names):
    full = np.nonzero((~bg).mean(1) > V.get("floorFill", 0.85))[0]; full = full[full > 0.8 * len(bg)]
    if len(full): bg[full.min():, :] = True
order = V.get("order", names)
# regions = connected areas of colour between ink lines (the x4 source keeps its lines closed); a seed claims the
# region under it for its part; an unclaimed region joins the claimed region it borders most closely
A_, B_ = lab[..., 1] - 128, lab[..., 2] - 128
# ink = the dark warm line; dark teal (the shadow under a hem) is shading of its own part, not a line
ink = (L < V.get("inkL", 35)) & ~bg & ~((A_ < -2.5) & (B_ < -1.5) & (L > V.get("inkCore", 15)))
# ink touching the crop's left/right edge is the sheet's floor line or a frame, not the figure
nI, iLab = cv2.connectedComponents(ink.astype(np.uint8), connectivity=8)
lowRows = int(0.75 * h)   # only near the feet: a line that also reaches the upper body is the figure (a rope in hand)
edgeIds = set(np.unique(np.concatenate([iLab[lowRows:, 0], iLab[lowRows:, -1]]))) - {0} - set(np.unique(iLab[:lowRows]))
if edgeIds and any(n.startswith("boot") for n in names): fl = np.isin(iLab, list(edgeIds)); ink &= ~fl; bg |= fl
cnt, comp = cv2.connectedComponents((~ink & ~bg).astype(np.uint8), connectivity=4)
owner = np.zeros(cnt, np.int32)          # region -> part id (k+2), 0 = unclaimed, -1 = claimed by several parts
pts = []
for k, n in enumerate(names):
    for (sx, sy) in V["seeds"][n]:
        X, Y = int(sx / SEED), int(sy / SEED); r = comp[Y, X]
        if r == 0:   # seed on a line: take the nearest region
            yy, xx = np.nonzero(comp[max(0, Y - 6):Y + 7, max(0, X - 6):X + 7])
            if len(yy): Y, X = max(0, Y - 6) + yy[0], max(0, X - 6) + xx[0]; r = comp[Y, X]
        if r:
            owner[r] = k + 2 if owner[r] in (0, k + 2) else -1; pts.append((X, Y, k + 2, r))
claimed = owner[comp] * (comp > 0)
# a region two parts claim has no line between them (hairline, ear on cheek): split it along the colour edge
mixed = [r for r in range(cnt) if owner[r] == -1]
if mixed:
    mm = np.isin(comp, mixed); mk = np.where(mm, 0, 1).astype(np.int32)
    for (X, Y, k, r) in pts:
        if owner[r] == -1: cv2.circle(mk, (X, Y), 2, k, -1); mk[~mm] = 1
    sp = cv2.watershed(img.copy(), mk)
    claimed[mm] = np.where(sp[mm] >= 2, sp[mm], 0)
_, li = cv2.distanceTransformWithLabels((claimed == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
lut = np.zeros(li.max() + 1, np.int32); lut[li[claimed > 0]] = claimed[claimed > 0]
nearest = lut[li]
ws = np.where(claimed > 0, claimed, np.where(comp > 0, nearest, 1)).astype(np.int32)
if "floor" in V: ws[int(V["floor"] / SEED):, :][comp[int(V["floor"] / SEED):, :] > 0] = 1
ws1 = ws.copy()
# ink: a line between two parts belongs to the FRONT one (it is that shape's silhouette); interior lines to their part
dmax = V.get("lineReach", 6); rank = {n: i for i, n in enumerate(order)}
best = np.full((h, w), -1, np.int32); bestRank = np.full((h, w), -1, np.int32)
for k, n in enumerate(names):
    dist = cv2.distanceTransform((ws1 != k + 2).astype(np.uint8), cv2.DIST_L2, 5)
    take = ink & (dist <= dmax) & (rank.get(n, -1) > bestRank)
    best[take] = k + 2; bestRank[take] = rank.get(n, -1)
ws[ink & (best > 0)] = best[ink & (best > 0)]
# dark shading wider than a line (under the cape hem, under the tunic) goes to the nearest part
_, li2 = cv2.distanceTransformWithLabels((ws1 < 2).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
lut2 = np.zeros(li2.max() + 1, np.int32); lut2[li2[ws1 >= 2]] = ws1[ws1 >= 2]
rest = ink & (best <= 0); ws[rest] = lut2[li2][rest]
# a front part keeps the tops of the lines it overlaps (leg outlines under the tunic hem) as thin ticks; an opening of
# the part's mask drops them and gives those pixels to the nearest other part
for n, k in V.get("open", {}).items():
    if n not in names: continue
    pid = names.index(n) + 2; m = (ws == pid).astype(np.uint8)
    kept = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))) > 0
    drop = (m > 0) & ~kept
    if drop.any():
        other = (ws >= 2) & (ws != pid)
        _, li3 = cv2.distanceTransformWithLabels((~other).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        lut3 = np.zeros(li3.max() + 1, np.int32); lut3[li3[other]] = ws[other]
        ws[drop] = lut3[li3][drop]
# cut: a part's pixels on the far side of a line (two seed-px points, "below" = right of a->b) go to the nearest other
# part; e.g. the dark leg tops under the walk key's hem are leg shading, not tunic, and would swing with the hem
for n, (a, b) in V.get("cut", {}).items():
    if n not in names: continue
    pid = names.index(n) + 2; (ax, ay), (bx, by) = [(q[0] * SEED, q[1] * SEED) for q in (a, b)]
    YY, XX = np.mgrid[0:h, 0:w]; side = (bx - ax) * (YY - ay) - (by - ay) * (XX - ax) > 0
    drop = (ws == pid) & side
    if drop.any():
        other = (ws >= 2) & (ws != pid)
        _, li4 = cv2.distanceTransformWithLabels((~other).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        lut4 = np.zeros(li4.max() + 1, np.int32); lut4[li4[other]] = ws[other]
        ws[drop] = lut4[li4][drop]
# cutBg: lines past which a part's pixels are paper (a set's step that ran into the floor strip)
for n, lines in V.get("cutBg", {}).items():
    if n not in names: continue
    pid = names.index(n) + 2; YY, XX = np.mgrid[0:h, 0:w]
    for (a, b) in lines:
        (ax, ay), (bx, by) = [(q[0] * SEED, q[1] * SEED) for q in (a, b)]
        drop = (ws == pid) & ((bx - ax) * (YY - ay) - (by - ay) * (XX - ax) > 0); ws[drop] = 1; bg[drop] = True
fig = ws1 >= 2; ys, xs = np.nonzero(fig); crown = ys.min()
face = ws1 == (names.index("face") + 2 if "face" in names else -9); fy, fx = np.nonzero(face); chin = fy.max() if len(fy) else crown + V["Hpx"]
Hpx = float(V.get("Hpx", chin - crown))   # head height measured once per view (chin found by eye on the sheet)
chin = crown + Hpx
bootIds = [names.index(n) + 2 for n in names if n.startswith("boot")]
if bootIds:
    sole = np.nonzero(np.isin(ws1, bootIds))[0].max()
    legIds = [names.index(n) + 2 for n in names if n.startswith("leg")]
    if legIds: lx = np.nonzero(np.isin(ws1, legIds) & (np.arange(h)[:, None] > sole - 0.9 * Hpx))[1]
    else: lx = np.nonzero(np.isin(ws1, bootIds) & (np.arange(h)[:, None] > sole - 0.9 * Hpx) & (np.arange(h)[:, None] < sole - 0.3 * Hpx))[1]   # no leg above the boots (skirt to the boot top): the boot shafts
    cx = (lx.min() + lx.max()) / 2
else:
    sole = chin; cx = float(fx[fy >= chin - 2].mean())
cx = V.get("cx", cx)
# the floor line under the soles is not part of the boots; the soles' own bottom line is (sole is measured on the fills,
# so it sits just above that line): keep the boots' ink down to one line width below it
if bootIds:
    bi_ = np.nonzero(np.isin(ws, bootIds) & ink)[0]; bi_ = bi_[(bi_ > sole) & (bi_ <= sole + int(0.035 * Hpx))]
    ws[(bi_.max() if len(bi_) else sole) + 1:, :] = 1
T = lambda X, Y: (round((X - cx) / Hpx, 5), round((sole - Y) / Hpx, 5))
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
KEY = (255, 0, 255)
# clean cel colours: the upscaled sheet carries soft noise and anti-aliased edges that vectorise into specks and a
# ragged, blotchy line. Each part's pixels are clustered into K flat colours + the line; the darkest cluster becomes
# the sheet's one line colour; labels are median-smoothed (sorted by lightness) so edges are crisp but keep their shape;
# next to the paper only line pixels stay, so every silhouette is a clean line of the sheet's own weight.
inkAll = img[(L < V.get("inkL", 35)) & ~bg]
# the sheet's line colour = its darker ink (the median is pulled brown by anti-aliasing)
LINEC = (inkAll[np.argsort(inkAll.astype(np.int32).sum(1))[len(inkAll) // 4]] if len(inkAll) else np.uint8([18, 21, 30])).astype(np.uint8)
bgNear = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
def cleanPart(one, m, n, ext=None):
    K = V.get("K", {}).get(n, V.get("Kdef", 5)) + 1
    px = img[m & ~ext].astype(np.float32) if ext is not None and ext.any() else img[m].astype(np.float32)
    if len(px) < K * 4: return one
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5)
    cv2.setRNGSeed(7)
    _, lb, cen = cv2.kmeans(px, K, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    # deterministic: order clusters by lightness; cluster 0 = line if it is dark enough
    lum = cen @ np.float32([0.114, 0.587, 0.299]); srt = np.argsort(lum); rnk = np.empty(K, np.int32); rnk[srt] = np.arange(K)
    lab_ = np.full(m.shape, 255, np.uint8)
    if ext is not None and ext.any():
        own = m & ~ext; lab_[own] = rnk[lb.ravel()].astype(np.uint8)
        main = np.bincount(lab_[own], minlength=K)[1:K].argmax() + 1      # the part's main fill colour
        lab_[ext] = main
        if n in V.get("underRow", []):   # bands run on behind the hands: each hidden pixel takes the nearest own colour in its row
            own2 = own & (lab_ < K) & (lab_ > 0)
            for r in np.nonzero(ext.any(1))[0]:
                xs_o = np.nonzero(own2[r])[0]
                if len(xs_o) < 2: continue
                xe = np.nonzero(ext[r])[0]; k_ = np.searchsorted(xs_o, xe).clip(1, len(xs_o) - 1)
                lft, rgt = xs_o[k_ - 1], xs_o[k_]; pick = np.where(xe - lft <= rgt - xe, lft, rgt)
                lab_[r, xe] = lab_[r, pick]
        edge = cv2.dilate(bg.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0   # only against the paper: no seam inside the figure
        if n in HULLEDGE: edge |= HULLEDGE[n]   # the hidden area's straight guess of the silhouette gets the outline too
        if n in V.get("underLine", []):   # a drawn edge for the hidden area (the walk key's chest line behind the far arm)
            edge |= cv2.dilate((~m).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
        lab_[ext & edge] = 0                                              # its outline where the hidden area meets the outside
    else:
        lab_[m] = rnk[lb.ravel()].astype(np.uint8)
    lab_ = cv2.medianBlur(lab_, V.get("smoothP", {}).get(n, V.get("smooth", 5)))
    if V.get("lineGrow", 1) and lum[srt[0]] < V.get("lineLum", 70):   # the clusters give anti-aliased edge pixels to the fills: the
        g_ = cv2.dilate((lab_ == 0).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0   # line comes out thinner than the sheet's; grow it back
        lab_[g_ & (lab_ < K)] = 0
    cols = cen[srt].astype(np.uint8)
    isLine = lum[srt[0]] < V.get("lineLum", 70)
    if isLine: cols[0] = LINEC
    # keepCol: a dark fill the clusters fold into the line (the purple lining under a sitting hem): sheet pixels of the
    # part within a LAB tolerance of its RGB keep that colour as a fill of their own (shrunk, so the outline stays)
    if n in V.get("keepCol", {}):
        kc = V["keepCol"][n]; kl = cv2.cvtColor(np.uint8([[kc["rgb"][::-1]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
        xm = ((np.linalg.norm(lab - kl, axis=2) < kc.get("tol", 14)) & m).astype(np.uint8)
        xm = cv2.erode(cv2.medianBlur(xm * 255, 5), np.ones((3, 3), np.uint8), iterations=2) > 0
        lab_[xm & (lab_ < K)] = K; cols = np.vstack([cols, np.uint8([kc["rgb"][::-1]])])
    out = np.zeros_like(one); inside = m & (lab_ < len(cols))
    out[..., :3][inside] = cols[lab_[inside]]
    keep = inside & ~(bgNear & (lab_ != 0)) if isLine else inside
    out[..., 3] = keep * 255
    return out

out = {"view": sys.argv[2], "Hpx": Hpx, "origin": [float(cx), float(sole)], "crownH": round((sole - crown) / Hpx, 4), "chinH": round((sole - chin) / Hpx, 4), "order": V.get("order", names), "parts": {}}
grow = V.get("grow", 2)
HULLEDGE = {}
for k, n in enumerate(names):
    m = (ws == k + 2).astype(np.uint8)
    if m.sum() < 30: continue
    if n in V.get("solid", []) or (n.startswith("boot") and V.get("solidBoots", True)):   # one piece: drop stray specks (floor-shadow
        nc_, cc_, st_, _ = cv2.connectedComponentsWithStats(m, connectivity=8)             # fringe) that would drag pose.ground
        if nc_ > 2: big_ = st_[1:, 4].max(); m = np.isin(cc_, [i for i in range(1, nc_) if st_[i, 4] >= 0.05 * big_]).astype(np.uint8)
    ext = np.zeros_like(m, bool)
    if n in V.get("under", {}):   # what the parts in front hide (the tunic behind the arm): part colour + its outline
        occ = np.isin(ws, [names.index(q) + 2 for q in V["under"][n] if q in names])
        hull = np.zeros_like(m); cv2.fillPoly(hull, [cv2.convexHull(cv2.findNonZero(m))], 1)
        ext = (hull > 0) & occ
        HULLEDGE[n] = cv2.dilate((hull == 0).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
        if n in V.get("underClip", {}):   # the hidden area's outer contour, read off the sheet (seed px polygon)
            cl = np.zeros_like(m); cv2.fillPoly(cl, [np.int32([[q[0] * SEED, q[1] * SEED] for q in V["underClip"][n]])], 1); ext &= cl > 0
        if n in V.get("underReach", {}):   # only this far (x4 px) past the visible part: no hull spikes past the body line
            ext &= cv2.distanceTransform((1 - m).astype(np.uint8), cv2.DIST_L2, 5) <= V["underReach"][n]
        m = (m | ext).astype(np.uint8)
    mm = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1))) & (~bg).astype(np.uint8)
    one = np.zeros((h, w, 4), np.uint8); one[..., :3] = img; one[..., 3] = (mm > 0) * 255   # transparent outside the part
    if V.get("clean", True): one = cleanPart(one, mm > 0, n, ext)
    ys2, xs2 = np.nonzero(mm); bx0, by0 = max(0, xs2.min() - 4), max(0, ys2.min() - 4); bx1, by1 = min(w, xs2.max() + 5), min(h, ys2.max() + 5)
    tmp = tempfile.mkdtemp(); pi = os.path.join(tmp, "p.png"); po = os.path.join(tmp, "p.svg")
    cv2.imwrite(pi, one[by0:by1, bx0:bx1])
    c = vtracer.Config.poster(); c.hierarchical = "cutout"; c.max_colors = V.get("colors", {}).get(n, V.get("maxColors", 16))
    c.filter_speckle = V.get("speckle", {}).get(n, 4); c.corner_threshold = V.get("corner", 110); c.length_threshold = V.get("segLen", 6.0); c.splice_threshold = 45; c.path_precision = 2
    if n in V.get("polygon", []): c.mode = "polygon"   # straight-edged props (a stone step): no rounded corners
    c.convert_file(pi, po)
    svg = open(po).read(); paths = []
    for mt in re.finditer(r'<path d="([^"]+)" fill="(#[0-9A-Fa-f]{6})"(?: transform="translate\(([-\d.]+),([-\d.]+)\)")?', svg):
        d, col = mt.group(1), mt.group(2).lower(); tx = float(mt.group(3) or 0) + bx0; ty = float(mt.group(4) or 0) + by0
        r, g, b = int(col[1:3], 16), int(col[3:5], 16), int(col[5:7], 16)
        if r > 200 and b > 200 and g < 90: continue                        # the blank key
        if min(r, g, b) > 232: continue                                     # transparent holes come back white
        if abs(r - 250) < 12 and abs(g - 237) < 14 and abs(b - 224) < 16: continue   # sheet paper
        paths.append({"fill": col, "d": parse(d, tx, ty)})
    out["parts"][n] = {"paths": paths}
# backing: one flat shape behind the shoulders (hull of the listed parts, in the darkest cape colour), so a head turn or a
# braid swing never opens a hole to the background where the sheet drew nothing
if "backing" in V:
    bm = np.isin(ws, [names.index(q) + 2 for q in V["backing"] if q in names]).astype(np.uint8)
    if bm.sum():
        hull = np.zeros_like(bm); cv2.fillPoly(hull, [cv2.convexHull(cv2.findNonZero(bm))], 1)
        hull &= (~bg).astype(np.uint8)                       # only where the sheet drew the figure: never shows at rest
        hull = cv2.erode(hull, np.ones((5, 5), np.uint8))
        src = [q for q in V["backing"] if q.startswith("cape") and q in out["parts"]]
        area_ = {}
        for q in src:
            for p in out["parts"][q]["paths"]:
                xs_ = [v for c in p["d"] for v in c[1::2]]; ys_ = [v for c in p["d"] for v in c[2::2]]
                if xs_: area_[p["fill"]] = area_.get(p["fill"], 0) + (max(xs_) - min(xs_)) * (max(ys_) - min(ys_))
        lumc = lambda c: 0.299 * int(c[1:3], 16) + 0.587 * int(c[3:5], 16) + 0.114 * int(c[5:7], 16)
        cand = {c: a for c, a in area_.items() if lumc(c) > 60}
        col = max(cand, key=cand.get) if cand else "#7a3626"
        col = V.get("backingCol", col)                       # backingCol: force the backing colour (e.g. the jumper wool, not the cape)
        cs, _ = cv2.findContours(hull, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        paths = []
        for c_ in cs:
            if cv2.contourArea(c_) < 200: continue
            c_ = cv2.approxPolyDP(c_, 2.0, True)[:, 0, :]
            d_ = [["M", *T(*c_[0])]] + [["L", *T(*p)] for p in c_[1:]] + [["Z"]]
            paths.append({"fill": col, "d": [[c[0], *[float(v) for v in c[1:]]] for c in d_]})
        out["parts"]["backing"] = {"paths": paths}
    out["line"] = "#%02x%02x%02x" % (int(LINEC[2]), int(LINEC[1]), int(LINEC[0]))
if bootIds:   # limb centre lines, for placing joints: centre x and width of each limb part at heights (H units)
    out["limbs"] = {}
    for n in [q for q in names if q.startswith(("leg", "sleeve", "hand", "boot"))]:
        m = ws == names.index(n) + 2; rows = {}
        for yy in np.arange(0.0, V.get("limbMax", cfg.get("limbMax", 4.0)), 0.1):   # limbMax: top row in H (taller figures)
            r = int(round(sole - yy * Hpx))
            if 0 <= r < h:
                xs_ = np.nonzero(m[r])[0]
                if len(xs_): rows[round(float(yy), 2)] = [round(float((xs_.min() + xs_.max()) / 2 - cx) / Hpx, 3), round(float(xs_.max() - xs_.min()) / Hpx, 3)]
        out["limbs"][n] = rows
# freckles: tiny soft dots on the cheeks that the colour clustering merges into the skin; found as small blobs darker
# than the skin around them, away from the face's lines, kept as dots [x, y, r] in H
if "face" in names and V.get("freckles", True):
    fm = (ws == names.index("face") + 2)
    fm = cv2.erode(fm.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    far = cv2.distanceTransform((~ink).astype(np.uint8), cv2.DIST_L2, 5) > V.get("freckleInk", 7)
    d = L - cv2.GaussianBlur(L, (0, 0), 6)
    spot = (d < -V.get("freckleDL", 2.5)) & fm & far
    nS, sl, st, sc = cv2.connectedComponentsWithStats(spot.astype(np.uint8), connectivity=8)
    fr = []
    for i in range(1, nS):
        a = st[i, 4]; bw_, bh_ = st[i, 2], st[i, 3]
        if V.get("freckleMin", 5) <= a <= V.get("freckleMax", 90) and max(bw_, bh_) <= 3 * min(bw_, bh_) + 2:
            fr.append([round((sc[i][0] - cx) / Hpx, 4), round((sole - sc[i][1]) / Hpx, 4), round(max(1.2, (a / np.pi) ** 0.5) / Hpx, 4)])
    out["freckles"] = fr
    if "freckleFill" in V: out["freckleFill"] = V["freckleFill"]   # per-view freckle look (Calum close-ups: "#d9603c", freckleR 0.88 = 0.8 x the default 1.1)
    if "freckleR" in V: out["freckleR"] = V["freckleR"]
# eyes + mouth (for blink and talk): the dark marks inside the face; eyes = the biggest compact ones in its upper part,
# mouth = the widest flat one in its lower part. [x, y, w, h] in H (centre, size)
if "face" in names:
    fid = names.index("face") + 2; F = (ws1 == fid).astype(np.uint8)
    F = cv2.morphologyEx(F, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))   # fill the holes the marks make
    inner = cv2.erode(F, np.ones((9, 9), np.uint8)) > 0
    fy_, fx_ = np.nonzero(F); ftop, fbot = fy_.min(), fy_.max()
    nM, ml, ms, mc = cv2.connectedComponentsWithStats((ink & inner).astype(np.uint8), connectivity=8)
    def box(i): x_, y_, w_, h_ = ms[i, :4]; return [round((x_ + w_ / 2 - cx) / Hpx, 4), round((sole - (y_ + h_ / 2)) / Hpx, 4), round(w_ / Hpx, 4), round(h_ / Hpx, 4)]
    cand = [i for i in range(1, nM) if ms[i, 4] > 0.0004 * Hpx * Hpx]
    sol = lambda i: ms[i, 4] / float(ms[i, 2] * ms[i, 3])
    if os.environ.get("FACEDBG"):
        for i in cand: print("cand", i, box(i), "area/H2", round(ms[i, 4] / Hpx / Hpx, 4), "sol", round(sol(i), 2), "relY", round((ms[i, 1] + ms[i, 3] / 2 - ftop) / (fbot - ftop), 2))
    eyes = sorted([i for i in cand if ms[i, 1] + ms[i, 3] / 2 < ftop + 0.75 * (fbot - ftop) and sol(i) > 0.33 and ms[i, 4] > 0.003 * Hpx * Hpx and ms[i, 3] < 0.2 * Hpx], key=lambda i: -ms[i, 4])[:V.get("nEyes", 2)]
    mouth = sorted([i for i in cand if ms[i, 1] > ftop + 0.6 * (fbot - ftop) and ms[i, 2] > 1.5 * ms[i, 3] and i not in eyes], key=lambda i: -ms[i, 2])[:1]
    out["eyes"] = [box(i) for i in sorted(eyes, key=lambda i: ms[i, 0])]
    out["mouth"] = box(mouth[0]) if mouth else None
    # hand fixes where a mark touches the face outline (x4 crop px: [cx, cy, w, h])
    toH = lambda b: [round((b[0] - cx) / Hpx, 4), round((sole - b[1]) / Hpx, 4), round(b[2] / Hpx, 4), round(b[3] / Hpx, 4)]
    if "eyesPx" in V: out["eyes"] = [toH(b) for b in V["eyesPx"]]
    if "mouthPx" in V: out["mouth"] = toH(V["mouthPx"])
    if "eyesH" in V: out["eyes"] = V["eyesH"]          # read off a head-unit grid over the traced face
    if "mouthH" in V: out["mouth"] = V["mouthH"]
# blush: the sheet's soft cheek circles are a gradient the vectoriser flattens away; keep them as soft ellipses
if "blush" in V: out["blush"] = [[round((bx_ - cx) / Hpx, 4), round((sole - by_) / Hpx, 4), round(r_ / Hpx, 4)] for bx_, by_, r_ in V["blush"]]
# compact: path commands as one string of milli-H integers, file gzipped (a view is ~100 KB instead of ~1 MB)
def pack(cmds): return "".join(c[0] + (" ".join(str(int(round(v * 1000))) for v in c[1:]) if len(c) > 1 else "") for c in cmds)
for P in out["parts"].values():
    for q in P["paths"]: q["d"] = pack(q["d"])
import gzip
dst = sys.argv[3] if sys.argv[3].endswith(".gz") else sys.argv[3] + ".gz"
with gzip.open(dst, "wt") as fh: json.dump(out, fh, separators=(",", ":"))
print("Hpx", Hpx, "crownH", out["crownH"], "parts", len(out["parts"]), "paths", sum(len(p["paths"]) for p in out["parts"].values()))
if len(sys.argv) > 4:
    vis = img.copy(); rng = np.random.RandomState(3); cols = rng.randint(40, 255, (len(names) + 2, 3))
    for k in range(len(names)): vis[ws == k + 2] = (0.5 * vis[ws == k + 2] + 0.5 * cols[k + 2]).astype(np.uint8)
    for r in range(1, cnt):
        if owner[r] == 0:
            ys_, xs_ = np.nonzero(comp == r)
            if len(ys_) > 120: vis[comp == r] = (255, 0, 255); cv2.putText(vis, str(r), (int(xs_.mean()) - 8, int(ys_.mean()) + 4), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (0, 0, 0), 1)
    for k, n in enumerate(names):   # part names on the debug image
        ys_, xs_ = np.nonzero(ws == k + 2)
        if len(ys_): cv2.putText(vis, n, (int(xs_.mean()) - 20, int(ys_.mean())), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1)
    cv2.imwrite(sys.argv[4], vis)
