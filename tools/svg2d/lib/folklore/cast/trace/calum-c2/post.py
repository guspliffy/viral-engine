# post-process the traced C2 views (run after trace_vt.py: run_trace.sh does it). python3 post.py <view>...   (idempotent: marker "post")
#  1. ink: the vectoriser's near-black lines go dark BROWN like the sheet (sheet line core rgb 34,17,4 .. 55,34,14)
#  2. rock (brace): a touch greyer, less pink
#  3. head backfill: the traced "neck" part holds the skin under the whole face and now rides the head (calum-c2.mjs headNeck); where the head
#     sits in front of a sleeve / collar / coat, parts "back<name>" (that part's main colour, bound to the torso, drawn just before "neck") fill the
#     original head silhouette up to 0.05 H from that part, so a nod / turn shows knit, not paper, in the gap
import sys, re, json, gzip, os, collections
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); RS = 300; REACH = 0.05
HEAD = ("hat", "hair", "face", "ear", "neck"); BEHIND = ("coat", "collar", "sleeve", "hand")
def parse(d):
    out = []
    for m in re.finditer(r"([MLCQZ])([^MLCQZ]*)", d):
        n = [int(v) for v in m.group(2).split()]; out.append((m.group(1), n))
    return out
def flat(d):
    polys = []; cur = []; p = None
    for c, n in parse(d):
        if c == "M":
            if cur: polys.append(cur)
            cur = [(n[0], n[1])]; p = (n[0], n[1])
        elif c == "L": cur.append((n[0], n[1])); p = (n[0], n[1])
        elif c in "CQ":
            k = 3 if c == "C" else 2; cp = [p] + [(n[2 * i], n[2 * i + 1]) for i in range(k)]
            for t in np.linspace(0, 1, 9)[1:]:
                q = cp
                while len(q) > 1: q = [((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in zip(q, q[1:])]
                cur.append(q[0])
            p = cp[-1]
    if cur: polys.append(cur)
    return polys
def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def tohex(c): return "#%02x%02x%02x" % tuple(int(max(0, min(255, round(v)))) for v in c)
def brown(h):
    r, g, b = hexrgb(h); lum = .299 * r + .587 * g + .114 * b
    if lum < 60 and r >= b + 4: return tohex([.4 * r + .6 * 66, .4 * g + .6 * 38, .4 * b + .6 * 18])
    return h
def desat(h, k):
    r, g, b = hexrgb(h); l = .299 * r + .587 * g + .114 * b
    return tohex([l + (v - l) * k for v in (r, g, b)])
def run(v):
    f = os.path.join(HERE, v + ".json.gz"); T = json.load(gzip.open(f))
    if T.get("post"): print(v, "already post-processed"); return
    P = T["parts"]
    for n, part in P.items():
        for q in part["paths"]:
            q["fill"] = brown(q["fill"])
            if n == "rock":
                if lum(q["fill"]) > 60: q["fill"] = desat(q["fill"], .8)
    xs = [x for p in P.values() for q in p["paths"] for pl in flat(q["d"]) for x, y in pl]; ys = [y for p in P.values() for q in p["paths"] for pl in flat(q["d"]) for x, y in pl]
    x0, y0 = min(xs) - 100, min(ys) - 100; W = int((max(xs) - x0 + 100) * RS / 1000) + 1; Hh = int((max(ys) - y0 + 100) * RS / 1000) + 1
    YM = max(ys) + 100
    px = lambda pl: np.array([[(x - x0) * RS / 1000, (YM - y) * RS / 1000] for x, y in pl], np.int32)
    def mask(names):
        m = np.zeros((Hh, W), np.uint8)
        for n in names:
            for q in P[n]["paths"]:
                for pl in flat(q["d"]): cv2.fillPoly(m, [px(pl)], 255)
        return m
    heads = [n for n in HEAD if n in P]; head = mask(heads)
    k = int(REACH * RS); ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1))
    done = np.zeros_like(head); new = []
    for n in list(P):
        if not n.startswith(BEHIND): continue
        m = mask([n]); B = cv2.bitwise_and(head, cv2.dilate(m, ker)); B = cv2.bitwise_and(B, cv2.bitwise_not(done))
        B = cv2.morphologyEx(B, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
        if cv2.countNonZero(B) < 40: continue
        done |= B
        cnv = np.zeros((Hh, W, 3), np.uint8)
        for q in P[n]["paths"]:
            for pl in flat(q["d"]): cv2.fillPoly(cnv, [px(pl)], hexrgb(q["fill"])[::-1])
        sel = (m > 0) & (cnv.sum(2) > 3 * 90); col = collections.Counter(map(tuple, (cnv[sel] // 4 * 4).tolist())).most_common(1)[0][0][::-1]
        cs, _ = cv2.findContours(B, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); paths = []
        for c in cs:
            if cv2.contourArea(c) < 20: continue
            c = cv2.approxPolyDP(c, 1.0, True)[:, 0, :]
            seg = ["M%d %d" % (int(round(c[0][0] * 1000 / RS + x0)), int(round(YM - c[0][1] * 1000 / RS)))]
            seg += ["L%d %d" % (int(round(p[0] * 1000 / RS + x0)), int(round(YM - p[1] * 1000 / RS))) for p in c[1:]] + ["Z"]
            paths.append({"fill": tohex(col), "d": "".join(seg)})
        if paths: P["back" + n] = {"paths": paths}; new.append("back" + n)
    o = T["order"]; at = o.index("neck") if "neck" in o else min(i for i, n in enumerate(o) if n in HEAD); T["order"] = o[:at] + new + o[at:]
    T["post"] = 1; json.dump(T, gzip.open(f, "wt"), separators=(",", ":")); print(v, "back parts:", new)
def lum(h): r, g, b = hexrgb(h); return .299 * r + .587 * g + .114 * b
for v in sys.argv[1:]: run(v)
