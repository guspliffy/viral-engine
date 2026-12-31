# part-5 clean-up of the traced C2 views (run after post.py: run_trace.sh does it).  python3 post2.py <view>...   (idempotent: marker "post2")
#  1. knit stains: coat / collar / sleeve paths that are a THICK blob (max inscribed radius > STAIN_R units) in a mid-orange fill (lum 110..205) are the
#     vectoriser's ring colours (fill_highlights), not the sheet's thin pink line shading: they take the part's cream. Collar everywhere, coat / sleeves in the hem band.
#     (only the views in STAIN_VIEWS: reach, brace, uw2 are the ones the sheet shows plain cream in)
import sys, json, gzip, os, collections
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
_a = sys.argv; sys.argv = _a[:1]
from post import flat, hexrgb, lum   # post.py runs its view loop on import: argv is empty then
sys.argv = _a
STAIN_VIEWS = ("reach", "brace", "uw2"); STAIN_R = 20; HEM = 0.30
KNIT = ("coat", "collar", "sleeveN", "sleeveF", "backcollar", "backsleeveN", "backsleeveF")
def bbox(q):
    pts = np.array([p for pl in flat(q["d"]) for p in pl]); return pts.min(0), pts.max(0)
def thick(q, RSu=0.3):
    polys = flat(q["d"]); pts = np.array([p for pl in polys for p in pl]); lo = pts.min(0) - 5; hi = pts.max(0) + 5
    W = int((hi[0] - lo[0]) * RSu) + 2; H = int((hi[1] - lo[1]) * RSu) + 2; m = np.zeros((H, W), np.uint8)
    for p in polys:
        t = np.zeros((H, W), np.uint8); cv2.fillPoly(t, [np.array([[(x - lo[0]) * RSu, (y - lo[1]) * RSu] for x, y in p], np.int32)], 1); m ^= t
    return float(cv2.distanceTransform(m, cv2.DIST_L2, 3).max() / RSu) if m.sum() else 0.0
def area(q): return sum(abs(cv2.contourArea(np.array(p, np.float32))) for p in flat(q["d"]))
def cream_of(part):
    c = collections.Counter()
    for q in part["paths"]:
        if lum(q["fill"]) >= 205: c[q["fill"]] += area(q)
    return c.most_common(1)[0][0] if c else None
def stains(T):
    P = T["parts"]; n = 0
    cy = [bbox(q) for q in P["coat"]["paths"]]; y0 = min(b[0][1] for b in cy); y1 = max(b[1][1] for b in cy); band = y0 + HEM * (y1 - y0)
    for name in KNIT:
        if name not in P: continue
        cream = cream_of(P[name]) or cream_of(P["coat"])
        for q in P[name]["paths"]:
            if not (110 < lum(q["fill"]) < 205): continue
            lo, hi = bbox(q)
            if name in ("coat", "sleeveN", "sleeveF") and hi[1] > band: continue
            if thick(q) > STAIN_R: q["fill"] = cream; n += 1
    return n
# 2. sleeve outline up to the face: where the head sat over a sleeve, post.py's back<name> patch is plain fill; on a nod the patch shows beside the cheek with
#    no outline. Its boundary that faces away from the knit (the head side / paper, LINE_W units wide, in that sleeve's ink) is added as an ink path on the patch.
LINE_W = 24; RS = 300
def outline_backs(T):
    P = T["parts"]; names = [n for n in P if n.startswith("backsleeve")]
    if not names: return []
    real = [n for n in P if not n.startswith("back")]
    allq = [(q, pl) for n in real for q in P[n]["paths"] for pl in flat(q["d"])]
    xs = [x for q, pl in allq for x, y in pl]; ys = [y for q, pl in allq for x, y in pl]
    x0, y0 = min(xs) - 100, min(ys) - 100; W = int((max(xs) - x0 + 100) * RS / 1000) + 1; Hh = int((max(ys) - y0 + 100) * RS / 1000) + 1; YM = max(ys) + 100
    px = lambda pl: np.array([[(x - x0) * RS / 1000, (YM - y) * RS / 1000] for x, y in pl], np.int32)
    def mask(ns):
        m = np.zeros((Hh, W), np.uint8)
        for n in ns:
            for q in P[n]["paths"]:
                for pl in flat(q["d"]): cv2.fillPoly(m, [px(pl)], 255)
        return m
    HEADS = ("hat", "hair", "face", "ear", "neck")
    fig = mask([n for n in real if n not in HEADS] + [n for n in P if n.startswith("back")]); paper = cv2.bitwise_not(fig); k = int(LINE_W * RS / 1000) * 2 + 1
    near = cv2.dilate(paper, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    out = []
    for n in names:
        b = mask([n]); band = cv2.bitwise_and(b, near)
        band = cv2.morphologyEx(band, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        sl = "sleeveF" if "sleeveF" in n else "sleeveN"; src = P.get(sl) or P["coat"]
        ink = collections.Counter(q["fill"] for q in src["paths"] if lum(q["fill"]) < 60).most_common(1)[0][0]
        cs, _ = cv2.findContours(band, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); paths = []
        for c in cs:
            if cv2.contourArea(c) < 12: continue
            c = cv2.approxPolyDP(c, 1.0, True)[:, 0, :]
            seg = ["M%d %d" % (int(round(c[0][0] * 1000 / RS + x0)), int(round(YM - c[0][1] * 1000 / RS)))]
            seg += ["L%d %d" % (int(round(p[0] * 1000 / RS + x0)), int(round(YM - p[1] * 1000 / RS))) for p in c[1:]] + ["Z"]
            paths.append({"fill": ink, "d": "".join(seg)})
        P[n]["paths"] += paths; out.append((n, len(paths)))
    return out
# 3. specks of the head-bound parts that ride the nod: DROP = {view: [(part, fill, x0, y0, x1, y1)]} exact bbox in units (+-3), matched on the post.py output.
DROP = {"uw1": [("neck", "#341e0e", 174, 2773, 300, 2825), ("neck", "#442b17", 163, 2734, 322, 2823),
               ("neck", "#774626", 156, 2694, 167, 2742), ("neck", "#a4582e", 154, 2675, 160, 2694), ("neck", "#442b17", 141, 2659, 160, 2675), ("neck", "#774626", 99, 2635, 145, 2666)],      # dark scribble under the chin on a nod
        "uw2": [("face", "#fdb980", 319, 2598, 334, 2611), ("collar", "#f7c896", 317, 2596, 328, 2605)]}  # two skin / cream dashes outside the chin
def drop(T, v):
    n = 0
    for part, fill, *bb in DROP.get(v, []):
        keep = []
        for q in T["parts"][part]["paths"]:
            lo, hi = bbox(q)
            if q["fill"] == fill and all(abs(a - b) <= 3 for a, b in zip([lo[0], lo[1], hi[0], hi[1]], bb)): n += 1
            else: keep.append(q)
        T["parts"][part]["paths"] = keep
    return n
# 4. uw2 knife fist: the orange flame blob at the bottom of handF (ring colour) takes the skin colour; the thin curl lines stay
SKIN_BLOB = {"uw2": [("handF", "#f0945a", "#fcb980", 12)]}
def skin(T, v):
    n = 0
    for part, fr, to, mint in SKIN_BLOB.get(v, []):
        for q in T["parts"][part]["paths"]:
            if q["fill"] == fr and thick(q) > mint: q["fill"] = to; n += 1
    return n
# 5. hat net (reach, hang): thin brown hairlines of the hat go half way to the cap grey (soft ribs as the sheet, not a dark net); outlines (thick > RIB_T) stay
HAT_VIEWS = ("reach", "hang"); RIB_T = 10
def hat(T):
    P = T["parts"]["hat"]["paths"]; base = max((q for q in P if lum(q["fill"]) > 80 and abs(hexrgb(q["fill"])[2] - hexrgb(q["fill"])[0]) < 25), key=area)["fill"]; n = 0
    b = hexrgb(base)
    for q in P:
        r, g, bl = hexrgb(q["fill"])
        if lum(q["fill"]) < 75 and r >= bl + 6 and thick(q) <= RIB_T:
            q["fill"] = "#%02x%02x%02x" % tuple(int(round(.5 * c + .5 * d)) for c, d in zip((r, g, bl), b)); n += 1
    return n
def run(v):
    f = os.path.join(HERE, v + ".json.gz"); T = json.load(gzip.open(f))
    if not T.get("post"): print(v, "run post.py first"); return
    if T.get("post2"): print(v, "already post2"); return
    if v in STAIN_VIEWS: print(v, "stains recoloured:", stains(T))
    print(v, "dropped", drop(T, v), "skin blobs", skin(T, v), "hat ribs", hat(T) if v in HAT_VIEWS else 0)
    print(v, "back outlines:", outline_backs(T))
    T["post2"] = 1; json.dump(T, gzip.open(f, "wt"), separators=(",", ":"))
if __name__ == "__main__":
    for v in sys.argv[1:]: run(v)
