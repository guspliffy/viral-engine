# Plaits rebuilt from the traced silhouette + the sheet: smooth plump silhouette, ink outline of the sheet's weight, mid-brown fill and the lobe seams read off the sheet.
#   python3 isla-plaits.py [view...]   run AFTER run_isla.sh + isla-seeds-gen.py flags (before or after isla-ribs.py); replaces parts braid* of trace/isla/<view>.json.gz (default runA runB clap)
# trace_vt's colour clusters left the run plaits dark, flat and scalloped (Fable batch 1 fix 1): here the silhouette of the traced part is blurred (sigma 2.5 x4 px), the outline is a ring
# INK_W px wide inside it, the fill is the median brown of the sheet inside, the seams = pixels of the interior clearly darker than that fill (thin, kept 2 px grown).
import cv2, numpy as np, json, sys, re, os, gzip, tempfile, vtracer, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location("islaribs", os.path.join(HERE, "isla-ribs.py")); R = importlib.util.module_from_spec(sp); sp.loader.exec_module(R)
cfg = R.cfg; SRC = R.SRC; INK_W = 7; SEAM = "#3a1c0e"
tok = re.compile(r"[MLCZ]|-?\d+")
def polys(d):
    t = tok.findall(d); i = 0; out = []; cur = None; cmd = None
    while i < len(t):
        if t[i] in "MLCZ": cmd = t[i]; i += 1
        if cmd == "Z": continue
        if cmd == "M": out.append([(int(t[i]) / 1000, int(t[i + 1]) / 1000)]); i += 2; cmd = "L"
        elif cmd == "L": out[-1].append((int(t[i]) / 1000, int(t[i + 1]) / 1000)); i += 2
        elif cmd == "C":
            p0 = out[-1][-1]; q = [(int(t[i + j]) / 1000, int(t[i + j + 1]) / 1000) for j in (0, 2, 4)]; i += 6
            for s in range(1, 9):
                u = s / 8; a = (1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3
                out[-1].append((a[0] * p0[0] + a[1] * q[0][0] + a[2] * q[1][0] + a[3] * q[2][0], a[0] * p0[1] + a[1] * q[0][1] + a[2] * q[1][1] + a[3] * q[2][1]))
    return out
def plaits(name):
    V = cfg["views"][name]; x0, y0, x1, y1 = V["box"]; U = 4
    img = SRC[y0 * U:y1 * U, x0 * U:x1 * U]; h, w = img.shape[:2]
    f = os.path.join(HERE, "isla", name + ".json.gz"); d = json.load(gzip.open(f)); cx, sole = d["origin"]; Hp = d["Hpx"]
    L = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) * 100 / 255
    R.T = lambda X, Y: (round((X - cx) / Hp, 5), round((sole - Y) / Hp, 5))
    for pn in [p for p in d["parts"] if p.startswith("braid")]:
        M = np.zeros((h, w), np.uint8)
        for p in d["parts"][pn]["paths"]:
            if p["fill"].lower() in ("#eac99b", "#f6d7a6", "#efd1a9"): continue
            for pl in polys(p["d"]): cv2.fillPoly(M, [np.int32([[cx + x * Hp, sole - y * Hp] for x, y in pl])], 255)
        if M.sum() == 0: continue
        # silhouette: the sheet's own edge against the paper (crisp), kept to where the traced part is (a 7 px margin), so the root is cut where the hat / collar take over
        lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32); bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
        fg = (np.linalg.norm(lab - bgc, axis=2) >= V.get("bgTol", 16)).astype(np.uint8)
        near_ = cv2.dilate(M, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) > 0
        M = np.where(cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0, 255, 0).astype(np.uint8) * near_
        H2 = np.zeros((h, w), np.uint8)   # the hat + hair drawn over the plait roots: nothing of the plait (nor its outline ring) shows past their edge
        for hp_ in ("cap", "hair"):
            for p in d["parts"].get(hp_, {"paths": []})["paths"]:
                if p["fill"].lower() in ("#0a0904", "#080903") or int(p["fill"][1:3], 16) < 40: continue
                for pl in polys(p["d"]): cv2.fillPoly(H2, [np.int32([[cx + x * Hp, sole - y * Hp] for x, y in pl])], 255)
        M = M * (cv2.dilate(H2, np.ones((9, 9), np.uint8)) == 0)
        S = (cv2.GaussianBlur(M, (0, 0), 3.5) > 127).astype(np.uint8)
        nC, lb, st, _ = cv2.connectedComponentsWithStats(S, connectivity=8)
        S = np.isin(lb, [i for i in range(1, nC) if st[i, 4] > 300]).astype(np.uint8)
        I = cv2.erode(S, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * INK_W // 2 + 1, 2 * INK_W // 2 + 1)))
        core = cv2.erode(S, np.ones((15, 15), np.uint8)) > 0
        px = img[core].astype(np.float32); Lc = L[core]
        if len(px) < 50: continue
        hi = Lc >= np.percentile(Lc, 30)
        base = np.median(px[hi], axis=0).astype(np.uint8); bI = [int(v) for v in base]; bcol = "#%02x%02x%02x" % (base[2], base[1], base[0])
        seam = (L < np.median(Lc) - V.get("plaitDL", 4)) & (cv2.erode(S, np.ones((5, 5), np.uint8)) > 0)
        seam = cv2.morphologyEx(seam.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        nC, lb, st, _ = cv2.connectedComponentsWithStats(seam, connectivity=8)
        for i in range(1, nC):
            if st[i, 4] < 30: seam[lb == i] = 0
        seam = cv2.dilate(seam, np.ones((2, 2), np.uint8)) * I
        line = np.array([int(d["line"][5:7], 16), int(d["line"][3:5], 16), int(d["line"][1:3], 16)], np.uint8)
        one = np.zeros((h, w, 4), np.uint8)
        one[S > 0] = (*line, 255); one[I > 0] = (*base, 255); one[seam > 0] = (0x0e, 0x1c, 0x3a, 255)   # BGRA
        ys, xs = np.nonzero(S); bx0, by0 = max(0, xs.min() - 4), max(0, ys.min() - 4)
        tmp = tempfile.mkdtemp(); pi = os.path.join(tmp, "p.png"); po = os.path.join(tmp, "p.svg"); cv2.imwrite(pi, one[by0:ys.max() + 5, bx0:xs.max() + 5])
        c = vtracer.Config.poster(); c.hierarchical = "cutout"; c.max_colors = 4; c.filter_speckle = 3; c.corner_threshold = 100; c.length_threshold = 5.0; c.splice_threshold = 45; c.path_precision = 2
        c.convert_file(pi, po)
        paths = []
        for mt in re.finditer(r'<path d="([^"]+)" fill="(#[0-9A-Fa-f]{6})"(?: transform="translate\(([-\d.]+),([-\d.]+)\)")?', open(po).read()):
            dd, col = mt.group(1), mt.group(2).lower(); tx = float(mt.group(3) or 0) + bx0; ty = float(mt.group(4) or 0) + by0
            rr, gg, bb = int(col[1:3], 16), int(col[3:5], 16), int(col[5:7], 16)
            if min(rr, gg, bb) > 232 or (rr > 200 and bb > 200 and gg < 90): continue
            near = lambda a, b_: sum(abs(a[i] - b_[i]) for i in range(3)) < 60
            c3 = (rr, gg, bb); fill = bcol if near(c3, (bI[2], bI[1], bI[0])) else (SEAM if near(c3, (0x3a, 0x1c, 0x0e)) else d["line"])
            paths.append({"fill": fill, "d": R.pack(R.parse(dd, tx, ty))})
        d["parts"][pn] = {"paths": paths}
        print(name, pn, len(paths), "paths, base", bcol)
    with gzip.open(f, "wt") as o: json.dump(d, o, separators=(",", ":"))
if __name__ == "__main__":
    for v in (sys.argv[1:] or ["runA", "runB", "clap"]): plaits(v)
