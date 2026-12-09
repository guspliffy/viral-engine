# Render a traced view (trace/calum/<view>.json.gz) to a PNG for checking: parts in the view's order on a MAGENTA ground
# (any magenta inside the figure = a gap/hole), optional crop in x4 crop px, optional --parts to draw only some parts,
# --sheet to put the sheet's own crop beside it.   python3 check_view.py <view> <out.png> [x0 y0 x1 y1] [--parts a,b] [--sheet]
import gzip, json, re, sys, os, cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
view, out = sys.argv[1], sys.argv[2]; args = sys.argv[3:]
tint = False; parts = None; zoom = 1.0; sheet = False; box = None; rest = []
i = 0
while i < len(args):
    if args[i] == "--parts": parts = args[i + 1].split(","); i += 2
    elif args[i] == "--sheet": sheet = True; i += 1
    elif args[i] == "--tint": tint = True; i += 1
    elif args[i] == "--zoom": zoom = float(args[i + 1]); i += 2
    else: rest.append(int(args[i])); i += 1
if len(rest) == 4: box = rest
T = json.load(gzip.open(f"{HERE}/{view}.json.gz", "rt")); S = json.load(open(f"{HERE}/../calum-c3-seeds.json"))["views"][view]
x0, y0, x1, y1 = S["box"]; w, h = (x1 - x0) * 4, (y1 - y0) * 4
H = T["Hpx"]; ox, oy = T["origin"]; SS = 2
img = np.full((h * SS, w * SS, 3), (255, 0, 255), np.uint8)
tok = re.compile(r"[MLCQZ]|-?\d+")
def unpack(d):
    t = tok.findall(d); i = 0; cur = None; cmds = []
    while i < len(t):
        c = t[i]; i += 1
        n = {"M": 2, "L": 2, "C": 6, "Q": 4, "Z": 0}[c]; v = [int(t[i + j]) / 1000 for j in range(n)]; i += n; cmds.append((c, v))
    return cmds
def pt(x, y): return (ox + x * H) * SS, (oy - y * H) * SS
def poly(cmds):
    contours = []; cur = []; last = None
    for c, v in cmds:
        if c == "M":
            if cur: contours.append(cur)
            cur = [pt(*v)]; last = v
        elif c == "L": cur.append(pt(*v)); last = v
        elif c == "C":
            p0 = np.array(last); p1, p2, p3 = [np.array(v[k:k + 2]) for k in (0, 2, 4)]
            for t_ in np.linspace(0, 1, 9)[1:]:
                q = (1 - t_) ** 3 * p0 + 3 * (1 - t_) ** 2 * t_ * p1 + 3 * (1 - t_) * t_ ** 2 * p2 + t_ ** 3 * p3; cur.append(pt(*q))
            last = v[4:6]
        elif c == "Q":
            p0 = np.array(last); p1, p2 = [np.array(v[k:k + 2]) for k in (0, 2)]
            for t_ in np.linspace(0, 1, 7)[1:]:
                q = (1 - t_) ** 2 * p0 + 2 * (1 - t_) * t_ * p1 + t_ ** 2 * p2; cur.append(pt(*q))
            last = v[2:4]
    if cur: contours.append(cur)
    return contours
PM = {}
for n in T["order"]:
    if n not in T["parts"] or (parts and n not in parts): continue
    PM[n] = np.zeros((h * SS, w * SS), np.uint8)
    for p in T["parts"][n]["paths"]:
        m = np.zeros((h * SS, w * SS), np.uint8)
        for c in poly(unpack(p["d"])):   # evenodd: a contour inside another is a hole (the pocket, the teeth), so XOR the fills
            mc = np.zeros_like(m); cv2.fillPoly(mc, [np.round(np.array(c) * 1).astype(np.int32)], 255, lineType=cv2.LINE_8); m ^= mc
        col = tuple(int(p["fill"][k:k + 2], 16) for k in (5, 3, 1))
        img[m > 0] = col; PM[n][m > 0] = 255
if tint:
    rng = np.random.RandomState(5)
    for n in PM:
        c_ = rng.randint(0, 255, 3).astype(np.float32); sel = PM[n] > 0
        img[sel] = (0.45 * img[sel] + 0.55 * c_).astype(np.uint8)
        ys, xs = np.nonzero(sel)
        if len(ys): cv2.putText(img, n, (int(xs.mean()) - 40, int(ys.mean())), cv2.FONT_HERSHEY_SIMPLEX, 1.4, (0, 0, 0), 3)
img = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA)
if sheet:
    sh = cv2.imread("/mnt/project-files/base-folklore/sheets/kelpie/C3-b-x4p.png")[y0 * 4:y1 * 4, x0 * 4:x1 * 4]
    img = np.hstack([sh, img])
if box:
    a, b, c, d = box
    img = img[b:d, a:c] if not sheet else np.hstack([img[b:d, a:c], img[b:d, w + a:w + c]])
if zoom != 1.0: img = cv2.resize(img, None, fx=zoom, fy=zoom, interpolation=cv2.INTER_CUBIC)
s = min(1.0, 1200 / max(img.shape[:2])); img = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA) if s < 1 else img
cv2.imwrite(out, img); print(out, img.shape)
