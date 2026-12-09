# Builds the Talker's and Teller's ACTION KEY and WALK-PHASE traces from the Codex panels (one-off builder; reproduces every key trace).
#   python3 talker-teller-gen.py up [who:view ...]       crop each key out of its panel and upscale x4 (Real-ESRGAN anime 6B: ESR_DIR = a folder with up.py + anime6b.pth,
#                                                        default base-folklore's tools/esr) -> /mnt/project-files/base-crime/codex/x4/<who>-<view>.png (kept, skipped when present)
#   python3 talker-teller-gen.py cfg                     write the key views' entries into talker-body-seeds.json / teller-body-seeds.json (the sheet views stay as they are)
#   python3 talker-teller-gen.py finish [who:view ...]   bases-gen post (line colour) + this file's clean-ups on the existing traces, no retrace
#   python3 talker-teller-gen.py trace [who:view ...]    cfg, then trace each key view (and re-trace the sheet views with "all") with trace_crime.py -> trace/<who>-body/<view>.json.gz
# Panels (on model, prompts in lib/crime/design/CODEX-PANELS.md): talker-actions, talker-walk, teller-actions-1, teller-actions-2, teller-walk (/mnt/project-files/base-crime/codex/out).
# A key view's seeds are in ITS crop's x4 px; "src" names the crop's x4 image (trace_crime.py patch); "cx" = the x origin (between the feet / pelvis), "Hpx" = the key's own
# head height (crown to chin) in x4 px, measured per key (a Codex panel's figures have their own size). Set pieces (stair, rail, balusters, shelf, desk, chair, the stranger's
# hand) are an undrawn part "void": claimed so no figure part grows into them, never put in the rig's draw order. Held props are parts of their own (umbrella, box, folder, envelope).
import json, sys, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
X4 = "/mnt/project-files/base-crime/codex/x4"; PANELS = "/mnt/project-files/base-crime/codex/out"
ESR = os.environ.get("ESR_DIR", "/mnt/project-files/base-folklore/tools/esr")
DBG = os.environ.get("TT_DBG", "/mnt/project-files/base-crime/sheets/dbg")
# key -> (panel, crop box in panel px)
CROPS = {
  "talker": {
    "kneel": ("talker-actions.png", [55, 150, 600, 695]), "desk": ("talker-actions.png", [655, 125, 1120, 695]),
    "carry": ("talker-actions.png", [1165, 25, 1520, 695]), "give": ("talker-actions.png", [1720, 25, 2060, 695]),
    "carry1": ("talker-carry-walk.png", [40, 140, 430, 905]), "carry2": ("talker-carry-walk.png", [440, 160, 745, 905]),
    "carry3": ("talker-carry-walk.png", [800, 150, 1090, 905]), "carry4": ("talker-carry-walk.png", [1130, 140, 1500, 905]),
    "walk1": ("talker-walk.png", [70, 140, 490, 792]), "walk2": ("talker-walk.png", [490, 160, 840, 792]),
    "walk3": ("talker-walk.png", [990, 135, 1210, 792]), "walk4": ("talker-walk.png", [1310, 120, 1710, 792]),
  },
  "teller": {
    "stair": ("teller-actions-1.png", [70, 195, 510, 895]), "kneel": ("teller-actions-1.png", [525, 330, 1040, 895]),
    "umbrella": ("teller-actions-1.png", [1090, 130, 1505, 895]),
    "desk": ("teller-actions-2.png", [140, 170, 670, 800]), "carry": ("teller-actions-2.png", [760, 65, 1050, 800]),
    "take": ("teller-actions-2.png", [1245, 65, 1774, 800]),
    "umbrella1": ("teller-umbrella-walk.png", [150, 5, 570, 700]), "umbrella2": ("teller-umbrella-walk.png", [670, 5, 1050, 700]),
    "umbrella3": ("teller-umbrella-walk.png", [1180, 5, 1530, 700]), "umbrella4": ("teller-umbrella-walk.png", [1600, 5, 2030, 700]),
    "stair1": ("teller-stair-climb-2.png", [40, 270, 385, 815]), "stair2": ("teller-stair-climb-2.png", [405, 270, 755, 815]),
    "stair3": ("teller-stair-climb-2.png", [780, 240, 1130, 815]), "stair4": ("teller-stair-climb-2.png", [1155, 245, 1510, 815]),
    "walk1": ("teller-walk.png", [50, 215, 430, 845]), "walk2": ("teller-walk.png", [440, 240, 750, 845]),
    "walk3": ("teller-walk.png", [860, 215, 1060, 845]), "walk4": ("teller-walk.png", [1100, 200, 1500, 845]),
  },
}
def x4(who, v): return f"{X4}/{who}-{v}.png"
def up(who, v):
    panel, box = CROPS[who][v]; out = x4(who, v)
    if os.path.exists(out): return
    subprocess.check_call([sys.executable, "-I", f"{ESR}/up.py", f"{PANELS}/{panel}", out, ",".join(map(str, box))])

# ---- the key views (seeds in x4 crop px) ----
KEYS_DATA = {"talker": {}, "teller": {}}
def key(who, v, cx, Hpx, seeds, order, under=None, **kw):
    KEYS_DATA[who][v] = dict(cx=cx, Hpx=Hpx, seeds=seeds, order=order, under=under or {}, **kw)
# line settings of every key and sheet view: the SAME as the lean / compact bases (bases-gen.py "LINE SETTINGS": #3a2c26 flat, one line mask cut from the x4 source with ridge detection + stroke linking + a
# width cap + a minimum stroke length). The traces run through bases-gen.py's `_tracer` mode (trace_crime.py + that line patch, neither edited); `line` in each file is the same colour.
LINE = dict(lineRGB=[58, 44, 38], lineMask=dict(core=24, ridge=1.5, ridgeMax=72, valley=3, link=14, cone=40, rmax=2.6, minLen=22), lineGrow=0)
KEY_K = {"talker": dict(jacket=3, sleeveN=3, sleeveF=3, legN=2, legF=2, leg=2), "teller": dict(vest=3, sleeveN=3, sleeveF=3, sleeve=3, legN=2, legF=2, leg=2)}   # colours per part in the KEY views (sheet views keep bases-gen's)
KEY_K_EXC = {("teller", "walk2"): dict(legN=4)}   # walk2: the rear shoe is part of legN (bootN holds only a line fragment): its brown / skin / sole need the full colour count
STYLE_DROP = ("seeds", "order", "box", "Hpx", "cx", "under", "eyesPx", "mouthPx", "backing", "clipTop")
def kv(who, v, base, d):
    import cv2
    h, w = cv2.imread(x4(who, v)).shape[:2]
    o = {k: x for k, x in base.items() if k not in STYLE_DROP}
    o.update(floorFill=0.97, floorShadow=dict(rgb=[208, 170, 146], tol=18, below=0.88), src=x4(who, v), box=[0, 0, w // 4, h // 4], limbMax=7.6)
    o.update(d)
    if "fi" in o: o["forceInk"] = {**o.get("forceInk", {}), **o.pop("fi")}   # per-key forceInk thresholds (the panels' vest is darker than the sheet's)
    return o
def write_cfg():
    names = {}
    for who in ("talker", "teller"):
        p = f"{HERE}/{who}-body-seeds.json"; cfg = json.load(open(p)); base = cfg["views"]["walk"]
        K = KEYS_DATA[who]
        for v, d in K.items(): cfg["views"][v] = kv(who, v, base, d)
        cfg.pop("lineColor", None)
        for nm, v in cfg["views"].items():
            for k in ("lineClose", "lineMin", "lineScale"): v.pop(k, None)   # earlier line experiment
            v.update(LINE)
            if nm in KEYS_DATA[who]: v["K"] = {**v["K"], **KEY_K[who], **KEY_K_EXC.get((who, nm), {})}   # review-2 notes 31 / 36: the panels' soft cast shading (hem shadow on the thighs, shoulder, far leg) comes out as hard dark blocks when it gets a colour of its own; the sheets' suit is one flat fill
        json.dump(cfg, open(p, "w"), indent=0); names[who] = list(K)
    return names
# ---- after the tracer: the same finishing as the bases (bases-gen.post: the file's `line` + every line fill exactly #3a2c26, drop_flecks) and this file's own clean-ups ----
# (review-2 notes 30, 51, 54; the hand edits made to the Teller walk / gesture / take traces in 815e8d9 live here now, so a retrace reproduces them)
def _bases():
    import importlib.util
    sp = importlib.util.spec_from_file_location("bases_gen", f"{HERE}/bases-gen.py"); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
def _pts(q):
    import re
    n = [int(x) for x in re.findall(r"-?\d+", q["d"])]; return list(zip(n[0::2], n[1::2]))
def _poly(pts): return "M" + "L".join(f"{round(x)} {round(y)}" for x, y in pts) + "Z"
def _rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def _lum(c): return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
LINE_HEX = "#%02x%02x%02x" % tuple(LINE["lineRGB"])
# the Teller's take envelope (815e8d9, by hand then): a clean four-corner envelope, one outline, cream, flap lines; units 1/1000 H from the key's origin, y up
TAKE_ENV = [{"fill": LINE_HEX, "d": "M1884 4649L2876 4649L2876 5001L1884 5001Z"}, {"fill": "#f4ead6", "d": "M1896 4661L2864 4661L2864 4989L1896 4989Z"},
            {"fill": LINE_HEX, "d": "M1898 4995L2382 4858L2378 4846L1895 4982Z"}, {"fill": LINE_HEX, "d": "M2865 4982L2382 4846L2378 4858L2862 4995Z"}]
def clean_folder(d, part, L=1.2, W=0.42, t=0.035):
    """review-2 note 51: the Teller's kneel (and the Talker's) folder runs off the panel crop and ends in a saw-tooth cut. Replace it with a whole folder drawn as a prop (1.2 x 0.42 H,
    about 200 x 70 px in the kneel shot): oriented on the traced one's axis, its GRIP end where the traced grip end was (it runs under the hand), outline in the line colour, the
    traced main fill, a darker lower edge band and a crease line."""
    import numpy as np
    P = d["parts"]; pts = np.array([p for q in P[part]["paths"] for p in _pts(q)], float) / 1000.0
    c = pts.mean(0); w, vec = np.linalg.eigh((pts - c).T @ (pts - c)); u = vec[:, 1]
    if u[0] > 0: u = -u                     # u points from the free end (right) toward the grip (left)
    nrm = np.array([-u[1], u[0]]); pr = pts @ u; E = pts[pr > pr.max() - 0.06].mean(0) + u * (L - (pr.max() - pr.min()))   # the free end stays where the traced one's was; the rest of the 1.2 H runs under the hand
    fl = [q for q in P[part]["paths"] if q["fill"] != d["line"] and _lum(_rgb(q["fill"])) > 120]
    ar = lambda q: (lambda p: (max(x for x, _ in p) - min(x for x, _ in p)) * (max(y for _, y in p) - min(y for _, y in p)))(_pts(q))
    main = max(fl, key=ar)["fill"] if fl else "#eab785"; mc = _rgb(main); shade = "#%02x%02x%02x" % tuple(max(0, int(v * 0.86)) for v in mc)
    box = lambda e0, e1, w0, w1: np.array([E + u * e0 + nrm * w0, E + u * e1 + nrm * w0, E + u * e1 + nrm * w1, E + u * e0 + nrm * w1]) * 1000
    P[part] = {"paths": [{"fill": d["line"], "d": _poly(box(-L, 0, -W / 2, W / 2))}, {"fill": main, "d": _poly(box(-L + t, -t, -W / 2 + t, W / 2 - t))},
                         {"fill": shade, "d": _poly(box(-L + t, -t, -W / 2 + t, -W / 2 + t + 0.07))}, {"fill": d["line"], "d": _poly(box(-L + 0.22, -L + 0.22 + 0.025, -W / 2 + t, W / 2 - t))}]}
def tidy(path, who, v):
    import gzip
    d = json.load(gzip.open(path, "rt")); n = 0
    for name in ("hair", "face"):   # a long hair-line stroke across the crop's top (the panel's row divider): wider than 1.2 H, under 0.06 H tall
        if name in d["parts"]:
            keep = [q for q in d["parts"][name]["paths"] if not ((lambda p: p and max(x for x, _ in p) - min(x for x, _ in p) > 1200 and max(y for _, y in p) - min(y for _, y in p) < 60)(_pts(q)))]
            n += len(d["parts"][name]["paths"]) - len(keep); d["parts"][name]["paths"] = keep
    for name in ("legN", "legF", "bootN", "bootF", "leg", "boot"):   # review-2 notes 30 / 36: floor-shadow slivers on the sole line (under 0.007 H tall, within 0.04 H of the sole): they stretch the shoe's extent and read as specks
        if name in d["parts"]:
            def sliver(q):
                p = _pts(q); ys = [y for _, y in p]
                return bool(p) and max(ys) - min(ys) < 7 and max(ys) <= 40 and min(ys) >= -20
            keep = [q for q in d["parts"][name]["paths"] if not sliver(q)]; n += len(d["parts"][name]["paths"]) - len(keep); d["parts"][name]["paths"] = keep
    # review-2 notes 36 / 37 (blotches, ragged pale patch, red scrap): a sleeve part is cream (any non-line fill between the line and the light tones is vest pixels the region grew into: it takes the sleeve's main
    # cream), a vest part is one brown (a light piece inside it is sleeve pixels of the under-fill: it takes the vest's main brown)
    def main_fill(P, ok):
        fl = [q for q in P["paths"] if q["fill"] != d["line"] and ok(_lum(_rgb(q["fill"])))]
        ar = lambda q: (lambda p: (max(x for x, _ in p) - min(x for x, _ in p)) * (max(y for _, y in p) - min(y for _, y in p)))(_pts(q)) if _pts(q) else 0
        return max(fl, key=ar)["fill"] if fl else None
    for name in (("sleeveN", "sleeveF", "sleeve") if who == "teller" else ()):   # the Teller's sleeves are cream shirt; the Talker's are suit
        P = d["parts"].get(name)
        if P:
            m = main_fill(P, lambda l: l >= 150)
            for q in P["paths"]:
                if m and q["fill"] != d["line"] and 60 < _lum(_rgb(q["fill"])) < 140: q["fill"] = m; n += 1
    P = d["parts"].get("vest")
    if P:
        m = main_fill(P, lambda l: 60 < l < 140)
        for q in P["paths"]:
            if m and q["fill"] != d["line"] and _lum(_rgb(q["fill"])) >= 150: q["fill"] = m; n += 1
    for P in d["parts"].values(): P["paths"] = [q for q in P["paths"] if not q.get("bk")]   # (an earlier silhouette-backing experiment left none of these; kept so a re-run strips them)
    if (who, v) == ("teller", "take") and "envelope" in d["parts"]: d["parts"]["envelope"] = {"paths": [dict(q) for q in TAKE_ENV]}
    if v == "kneel":
        for part in ("envelope", "folder"):
            if part in d["parts"]: clean_folder(d, part)
    with gzip.open(path, "wt") as fh: json.dump(d, fh, separators=(",", ":"))
    return n
def finish(who, v):
    B = _bases(); path = f"{HERE}/{who}-body/{v}.json.gz"
    B.post(path, False, who, v); fl = B.drop_flecks(path); st = tidy(path, who, v)
    print(f"post ok" + (f", {fl} floor flecks" if fl else "") + (f", {st} stray strokes" if st else ""))
def trace(items):
    names = {w: list(K) for w, K in KEYS_DATA.items()} if os.environ.get("TT_NOCFG") else write_cfg()   # TT_NOCFG=1: the seeds files are already written (parallel runs: `cfg` once, then several `trace`)
    os.makedirs(DBG, exist_ok=True)
    cfg = {w: json.load(open(f"{HERE}/{w}-body-seeds.json"))["views"] for w in names}
    sel = [(w, v) for w in names for v in names[w] if not items or f"{w}:{v}" in items or w in items]
    sel += [(w, v) for w in names for v in cfg[w] if v not in names[w] and f"{w}:{v}" in items]   # a sheet view of the seeds file (walk, gesture, sit, ...): only when named
    for who, v in sel:
        print(who, v, end=": ", flush=True)
        subprocess.check_call([sys.executable, f"{HERE}/bases-gen.py", "_tracer", f"{HERE}/{who}-body-seeds.json", v, f"{HERE}/{who}-body/{v}.json", f"{DBG}/{who}-{v}.png"], cwd=HERE)
        finish(who, v)

# =================== SEEDS ===================
TUJ = dict(jacket=["sleeveN", "handN", "sleeveF", "handF"], legN=["handN"], legF=["handN", "handF"])
TWO = ["legN", "bootN", "legF", "bootF", "handN", "sleeveN", "jacket", "handF", "sleeveF", "neck", "collar", "tie", "hair", "ear", "face"]
key("talker", "walk1", 800, 370, dict(
    hair=[[800, 200], [760, 300], [900, 130], [1000, 150]], face=[[1000, 300], [1030, 230], [950, 380]], ear=[[840, 290]], neck=[[890, 425]],
    collar=[[875, 475], [930, 500]], tie=[[960, 600], [975, 650]],
    jacket=[[800, 825], [850, 1075], [800, 1250], [975, 1300], [750, 625]],
    sleeveN=[[520, 950], [450, 1150], [600, 800], [420, 1250]], sleeveF=[[1075, 1075], [1000, 975], [1150, 1175], [1210, 1175]],
    handN=[[375, 1425], [425, 1475]], handF=[[1300, 1275], [1350, 1325], [1250, 1237]],
    legN=[[500, 1750], [375, 2000], [250, 2200], [700, 1625]], legF=[[1000, 1500], [1075, 1800], [1200, 2200], [1300, 2300]],
    bootN=[[150, 2375], [275, 2475], [325, 2525]], bootF=[[1375, 2400], [1525, 2312], [1275, 2500]]), TWO, TUJ)
key("talker", "walk2", 750, 375, dict(
    hair=[[800, 200], [760, 300], [900, 125], [1010, 150]], face=[[1000, 300], [1030, 230], [950, 380]], ear=[[840, 280]], neck=[[900, 430]],
    collar=[[880, 490], [940, 500]], tie=[[960, 600], [970, 650]],
    jacket=[[780, 700], [800, 900], [700, 1250], [900, 1300], [850, 1100], [650, 1150]],
    sleeveN=[[500, 900], [450, 1050], [420, 1200], [600, 800]], sleeveF=[[950, 850], [985, 1000], [1050, 1130], [1090, 1200]],
    handN=[[310, 1400], [350, 1480], [290, 1450]], handF=[[1200, 1300], [1230, 1370]],
    legN=[[500, 1900], [330, 2150], [580, 1650], [400, 2050]], legF=[[1000, 1650], [1150, 1850], [1050, 2100], [1080, 2250]],
    bootN=[[150, 2400], [250, 2430], [350, 2450]], bootF=[[1150, 2450], [1050, 2430], [1250, 2430]]), TWO, TUJ)
TW3 = ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"]
key("talker", "walk3", 250, 370, dict(
    hair=[[250, 150], [200, 250], [350, 100], [300, 300]], face=[[425, 290], [400, 230], [380, 370]], ear=[[320, 262]], neck=[[375, 425]],
    collar=[[325, 475], [375, 500]], tie=[[425, 575], [450, 650]],
    jacket=[[250, 800], [350, 1100], [300, 1250], [380, 900], [200, 1000]],
    sleeveN=[[200, 900], [215, 1100], [210, 1250]], sleeveF=[[520, 1100], [560, 1190]],
    handN=[[250, 1480], [300, 1580], [230, 1420]], handF=[[600, 1350], [640, 1420], [560, 1280]],
    legN=[[150, 2000], [150, 2300], [180, 1700], [100, 1800]], legF=[[500, 1600], [650, 1750], [550, 1800], [400, 1950]],
    bootN=[[200, 2550], [350, 2570], [100, 2560]], bootF=[[400, 2250], [300, 2130], [480, 2330]]), TW3, TUJ)
key("talker", "walk4", 675, 365, dict(
    hair=[[640, 150], [570, 300], [700, 100], [800, 100]], face=[[800, 250], [830, 330], [770, 200]], ear=[[660, 262]], neck=[[760, 450]],
    collar=[[775, 490], [740, 480]], tie=[[810, 575], [830, 640]],
    jacket=[[675, 875], [725, 1200], [575, 1300], [800, 750], [650, 1050], [825, 1200]],
    sleeveN=[[425, 875], [350, 1050], [310, 1225], [500, 750]], sleeveF=[[900, 950], [1000, 1100], [1050, 1200]],
    handN=[[290, 1400], [325, 1450], [255, 1475]], handF=[[1160, 1290], [1200, 1350], [1100, 1250]],
    legN=[[525, 1600], [425, 1800], [300, 2000], [175, 2175]], legF=[[825, 1625], [1000, 1800], [1075, 2000], [1200, 2250]],
    bootN=[[100, 2450], [230, 2450], [130, 2600], [70, 2380]], bootF=[[1175, 2475], [1350, 2375], [1450, 2300]]), TWO, TUJ)


# kneel (profile right, on the left knee, one hand on the front knee, the other holds out a folder; the folder runs off the panel crop)
key("talker", "kneel", 550, 440, dict(
    hair=[[900, 150], [820, 300], [1000, 100], [870, 380]], face=[[1045, 333], [1000, 245], [1045, 445]], ear=[[870, 333]], neck=[[930, 470]],
    collar=[[855, 530], [980, 530], [920, 600]], tie=[[935, 645], [910, 780], [900, 890]],
    jacket=[[735, 735], [755, 1000], [555, 1335], [735, 1310], [445, 1380], [1070, 670], [1045, 845], [890, 1045]],
    sleeveN=[[445, 780], [380, 955], [445, 1065], [555, 1155], [580, 1245]], sleeveF=[[1180, 735], [1265, 930], [1380, 980], [1465, 1045], [1535, 1110]],
    handN=[[850, 1230], [900, 1270], [770, 1200]], handF=[[1645, 1110], [1755, 1090], [1690, 1155]], folder=[[1990, 1160], [2100, 1200], [1880, 1150]],
    legN=[[600, 1650], [700, 1900], [500, 1850], [350, 1800], [250, 1850]], legF=[[1000, 1310], [1155, 1420], [1065, 1690], [955, 1910], [845, 1420], [670, 1465]],
    bootN=[[135, 1780], [155, 2000], [200, 2090], [225, 1730]], bootF=[[955, 2045], [1155, 2065], [1290, 2100]]),
    ["legN", "bootN", "legF", "bootF", "folder", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"],
    dict(TUJ, folder=["handF"]), fi=dict(jacket=16, sleeveN=16, sleeveF=16))
# desk (seated, facing right, near hand on the knee, far hand flat on the desk top; chair and desk = void)
key("talker", "desk", 520, 385, dict(
    hair=[[500, 150], [425, 250], [625, 75], [525, 325], [675, 150]], face=[[660, 275], [712, 350], [625, 375], [637, 212]], ear=[[525, 287]], neck=[[587, 412]],
    collar=[[545, 480], [640, 490], [590, 570]], tie=[[625, 550], [630, 700], [637, 825]],
    jacket=[[350, 650], [325, 825], [450, 1000], [250, 1150], [750, 750], [575, 1075], [640, 1150], [680, 1230], [300, 1400], [690, 1000], [700, 1100], [715, 1180]],
    sleeveN=[[237, 725], [225, 925], [275, 1050], [375, 1175], [450, 1237]], sleeveF=[[840, 690], [950, 820], [1060, 900]],
    handN=[[575, 1312], [662, 1350], [700, 1400], [537, 1275]], handF=[[1225, 962], [1300, 975], [1362, 987]],
    legN=[[625, 1750], [600, 1950], [575, 1400], [450, 1400]], legF=[[900, 1400], [1075, 1450], [950, 1750], [950, 1975], [750, 1350]],
    bootN=[[600, 2150], [700, 2200], [525, 2175]], bootF=[[950, 2125], [1100, 2175], [825, 2200]],
    void=[[112, 1250], [137, 1750], [100, 1000], [300, 1550], [150, 1550], [425, 2000], [300, 1825], [820, 1700], [1250, 1050], [1750, 1050], [1050, 1175], [1500, 1160],
          [1250, 1750], [1250, 2200], [1700, 1750], [1700, 2200], [800, 1830], [1050, 1950], [175, 1300], [190, 1400], [100, 1150], [175, 1550], [1500, 1100], [1300, 1110]]),
    ["void", "legF", "bootF", "legN", "bootN", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"], TUJ, fi=dict(jacket=16, sleeveN=16, sleeveF=16))
# carry (a walk, two hands under a document box held at the belt; the far sleeve is hidden behind the box)
key("talker", "carry", 650, 375, dict(
    hair=[[560, 180], [620, 70], [700, 60], [540, 290]], face=[[740, 250], [780, 330], [700, 350], [760, 180]], ear=[[590, 270]], neck=[[640, 430]],
    collar=[[590, 470], [700, 470], [660, 550]], tie=[[720, 530], [740, 650], [760, 760]],
    jacket=[[620, 700], [560, 950], [700, 1100], [450, 1300], [700, 1300], [850, 800], [800, 1000]],
    sleeveN=[[360, 650], [320, 850], [350, 1000], [450, 1100], [520, 1180]],
    box=[[700, 880], [1000, 880], [900, 1000], [950, 1050], [680, 1050], [1100, 1100]],
    handN=[[650, 1250], [720, 1230], [780, 1275]], handF=[[1170, 1230], [1130, 1280], [1200, 1170]],
    legN=[[400, 1600], [300, 1800], [200, 2100], [150, 2300]], legF=[[800, 1650], [900, 1900], [1000, 2200], [1080, 2330], [700, 1500]],
    bootN=[[120, 2500], [200, 2600], [300, 2630], [60, 2450]], bootF=[[1150, 2520], [1250, 2480], [1350, 2450], [1050, 2540]]),
    ["legN", "bootN", "legF", "bootF", "jacket", "sleeveN", "box", "handN", "handF", "neck", "collar", "tie", "hair", "ear", "face"],
    dict(jacket=["sleeveN", "handN", "box"], legN=["handN"], legF=["handN", "handF"]), fi=dict(jacket=16, sleeveN=16, sleeveF=16))
# give (standing in profile, the far arm holds an envelope out in front; one leg = "leg" / "boot", the other is its clone like the profile view)
key("talker", "give", 200, 375, dict(
    hair=[[170, 120], [130, 250], [250, 60], [280, 150]], face=[[380, 260], [420, 330], [350, 380], [380, 180]], ear=[[230, 230]], neck=[[290, 430]],
    collar=[[270, 470], [340, 500]], tie=[[360, 540], [400, 620]],
    jacket=[[250, 700], [220, 900], [350, 1100], [390, 1250], [300, 800]],
    sleeveN=[[100, 900], [95, 1100], [110, 1300], [120, 1380]], sleeveF=[[470, 860], [500, 880], [600, 850], [700, 830], [780, 850]],
    handN=[[270, 1450], [300, 1550], [250, 1600]], handF=[[900, 780], [950, 830], [1000, 800], [860, 850]], envelope=[[1100, 750], [1250, 740], [1000, 730], [1180, 800]],
    leg=[[150, 1700], [130, 2000], [150, 2300], [250, 1600], [200, 2400]], boot=[[230, 2570], [350, 2610], [150, 2600]]),
    ["leg", "boot", "envelope", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"], dict(TUJ, envelope=["handF"]), fi=dict(jacket=16, sleeveN=16, sleeveF=16))

# =================== TELLER ===================
LUJ = dict(vest=["sleeveN", "handN", "sleeveF", "handF"], legN=["handN"], legF=["handN", "handF"])
# stair (3/4 to the right, climbing: the near arm swings back, the far hand grips the rail; stair, rail, balusters = void)
key("teller", "stair", 600, 400, dict(
    hair=[[700, 60], [540, 250], [600, 150], [850, 90]], face=[[830, 290], [780, 350], [900, 220], [760, 200]], ear=[[705, 310]], earring=[[712, 342]], neck=[[770, 440], [740, 470]],
    collar=[[710, 545], [830, 560], [790, 610]], vest=[[650, 700], [750, 800], [850, 850], [600, 900], [700, 950]], band=[[750, 1005], [600, 1000]],
    sleeveN=[[480, 800], [400, 950], [330, 1150], [300, 1300], [300, 1350]], handN=[[280, 1500], [300, 1600], [350, 1480]],
    sleeveF=[[930, 800], [950, 950], [1050, 1030], [1130, 990], [1180, 960]], handF=[[1380, 920], [1420, 880], [1450, 950], [1300, 930]],
    legN=[[500, 1250], [400, 1600], [300, 2000], [200, 2300], [150, 2500]], legF=[[900, 1350], [1050, 1500], [1000, 1700], [900, 1950], [800, 2050]],
    bootN=[[100, 2690], [300, 2740], [200, 2650]], bootF=[[750, 2250], [900, 2290], [1050, 2290], [780, 2200]],
    void=[[1100, 1230], [1300, 1050], [1600, 830], [1300, 1500], [1300, 1900], [1590, 1100], [1580, 1600], [1300, 1300], [1300, 2360], [1000, 2500], [1300, 2650], [1000, 2750],
          [1500, 2150], [1500, 2300], [1600, 1850], [1600, 1950], [1100, 2700], [1700, 2200], [600, 2330], [800, 2330], [500, 2750], [700, 2740]]),
    ["void", "legN", "bootN", "legF", "bootF", "handN", "sleeveN", "handF", "sleeveF", "band", "vest", "neck", "collar", "hair", "ear", "earring", "face"], LUJ)
# kneel (profile right, kneeling on the rear knee, one hand on the front knee, the other takes a folder from the shelf; shelf = void)
key("teller", "kneel", 500, 425, dict(
    hair=[[800, 100], [720, 300], [900, 50], [850, 350]], face=[[1050, 320], [1000, 240], [1110, 260], [1000, 400]], ear=[[880, 330]], earring=[[900, 340]], neck=[[950, 470]],
    collar=[[850, 520], [960, 520], [930, 600], [900, 640]], vest=[[700, 650], [800, 700], [900, 800], [700, 900], [800, 950], [1000, 650], [990, 700]], band=[[790, 1030]],
    sleeveN=[[550, 600], [450, 800], [380, 900], [430, 1000], [520, 1100], [580, 1170]], handN=[[800, 1260], [850, 1280], [900, 1230], [740, 1250]],
    sleeveF=[[1030, 650], [1100, 830], [1200, 950], [1300, 1050], [1400, 1100], [1440, 1130]], handF=[[1500, 1190], [1600, 1190], [1550, 1230]],
    envelope=[[1750, 1230], [1850, 1220], [1680, 1215]],
    legN=[[350, 1850], [500, 2000], [650, 2100]], legF=[[500, 1400], [700, 1550], [900, 1450], [900, 1700], [850, 1900], [300, 1350], [700, 1190], [640, 1200]],
    bootN=[[110, 1800], [100, 2000], [180, 2050], [150, 1900]], bootF=[[800, 2150], [950, 2180], [1050, 2160], [750, 2100]],
    void=[[1450, 1300], [1500, 1400], [1600, 1100], [1700, 1330], [1360, 1500], [1370, 1900], [1700, 960], [1500, 1000], [1900, 1000], [1450, 1100], [1900, 1100], [1700, 1450], [1800, 1400], [1870, 1500], [1500, 1570], [1700, 1620],
          [1900, 1660], [1600, 1800], [1750, 1900], [1900, 1850], [1650, 1980], [1800, 1760], [1500, 2110], [1700, 2150], [1900, 2200], [1500, 1750], [1550, 1900]]),
    ["void", "legN", "bootN", "legF", "bootF", "envelope", "handF", "sleeveF", "band", "vest", "sleeveN", "handN", "neck", "collar", "hair", "ear", "earring", "face"],
    dict(LUJ, envelope=["handF"]), fi=dict(vest=12, band=12), lineLum=38)
# umbrella (walking, the far hand holds the umbrella's handle; the umbrella is a part of its own, behind the figure)
key("teller", "umbrella", 520, 365, dict(
    umbrella=[[500, 200], [800, 250], [1200, 200], [1450, 350], [300, 420], [700, 440], [1000, 440], [1200, 450], [1500, 440], [900, 60], [940, 650], [940, 800]],
    hair=[[450, 650], [520, 520], [480, 760], [650, 480]], face=[[740, 650], [780, 720], [700, 560], [760, 600]], ear=[[570, 670]], earring=[[578, 692]], neck=[[700, 810]],
    collar=[[620, 850], [740, 870], [700, 930]], vest=[[550, 1000], [650, 1150], [720, 1050], [550, 1250], [620, 1250]], band=[[600, 1350], [700, 1340]],
    sleeveN=[[360, 950], [330, 1100], [300, 1300], [250, 1500], [230, 1650], [230, 1720]], handN=[[200, 1900], [260, 1850], [230, 1950], [280, 1980]],
    sleeveF=[[820, 1100], [810, 1280], [900, 1300], [940, 1220]], handF=[[970, 1050], [1000, 1100], [980, 1000], [950, 1150]],
    legN=[[400, 1900], [350, 2200], [250, 2500], [200, 2700], [500, 1600]], legF=[[700, 1700], [800, 2000], [950, 2400], [1050, 2700], [600, 1500], [750, 1900]],
    bootN=[[60, 2960], [250, 3000], [120, 2870]], bootF=[[1050, 3010], [1250, 2960], [1350, 2940], [1150, 2900]]),
    ["umbrella", "legN", "bootN", "legF", "bootF", "handN", "sleeveN", "handF", "sleeveF", "band", "vest", "neck", "collar", "hair", "ear", "earring", "face"], LUJ)
# desk (seated, facing right, near hand on the knee, far hand on the desk top; chair and desk = void)
key("teller", "desk", 450, 440, dict(
    hair=[[350, 100], [250, 300], [550, 70], [300, 420], [660, 400]], face=[[600, 260], [640, 330], [560, 380], [580, 200], [670, 230]], ear=[[390, 340]], earring=[[400, 365]], neck=[[520, 470], [500, 500]],
    collar=[[430, 550], [580, 580], [520, 640]], vest=[[450, 700], [550, 800], [500, 950], [600, 1000], [430, 900], [550, 700]], band=[[500, 1150], [350, 1150]],
    sleeveN=[[250, 800], [250, 1000], [300, 1250], [380, 1360], [470, 1420]], handN=[[650, 1440], [740, 1470], [800, 1500], [600, 1420]],
    sleeveF=[[730, 750], [800, 900], [900, 1000], [1000, 1050], [1100, 1070]], handF=[[1250, 1130], [1350, 1150], [1400, 1170], [1180, 1110]],
    legN=[[400, 1650], [700, 1600], [950, 1650], [900, 1900], [950, 2150], [800, 2200], [1050, 1700], [300, 1450], [400, 1500], [600, 1250], [700, 1300], [650, 1500], [750, 1520], [580, 1470]],
    bootN=[[880, 2420], [950, 2430]], bootF=[[1100, 2420], [1200, 2440], [1250, 2460], [1000, 2300], [1050, 2380]],
    void=[[60, 900], [80, 1100], [100, 1400], [70, 1500], [300, 1760], [500, 1760], [200, 1760], [100, 2000], [80, 2300], [180, 2200], [280, 2000], [300, 2350], [200, 2400], [200, 2210], [500, 2200],
          [900, 1250], [1500, 1230], [2000, 1260], [750, 1500], [1200, 1500], [1200, 2000], [1050, 1450], [1400, 1800], [1700, 2000], [1500, 2200], [1800, 1500], [2000, 1400], [1400, 2350], [1900, 2300], [1400, 1400], [300, 1705], [380, 1710], [500, 1752], [700, 2000], [690, 2200], [650, 2400]]),
    ["void", "bootF", "bootN", "legN", "handF", "sleeveF", "band", "vest", "sleeveN", "handN", "neck", "collar", "hair", "ear", "earring", "face"], LUJ)
# walk phases (profile right): contact, down, passing, up (limited animation, one drawing per phase)
LW = ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "band", "vest", "handN", "sleeveN", "neck", "collar", "hair", "ear", "earring", "face"]
key("teller", "walk1", 750, 365, dict(
    hair=[[650, 150], [570, 300], [780, 80], [620, 380]], face=[[860, 270], [900, 320], [830, 380]], ear=[[730, 320]], earring=[[735, 345]], neck=[[780, 440], [770, 470]],
    collar=[[740, 490], [830, 520], [800, 560]], vest=[[800, 700], [850, 800], [780, 900], [870, 650], [700, 900]], band=[[750, 980], [850, 985]],
    sleeveN=[[660, 600], [600, 700], [530, 900], [470, 1050], [400, 1190], [390, 1230]], handN=[[330, 1400], [370, 1450], [300, 1480], [350, 1350]],
    sleeveF=[[950, 900], [1050, 1020], [1130, 1130]], handF=[[1250, 1250], [1300, 1300], [1330, 1350], [1200, 1200]],
    legN=[[500, 1550], [400, 1750], [300, 1950], [220, 2150], [550, 1450]], legF=[[850, 1450], [950, 1700], [1050, 1950], [1150, 2200], [700, 1250], [700, 1100], [800, 1150]],
    bootN=[[90, 2300], [160, 2420], [250, 2470], [190, 2300]], bootF=[[1150, 2440], [1300, 2400], [1420, 2330]]), LW, LUJ)
key("teller", "walk2", 580, 370, dict(
    hair=[[580, 130], [520, 300], [680, 90], [540, 380]], face=[[780, 290], [800, 330], [760, 380], [740, 200]], ear=[[670, 320]], earring=[[672, 322]], neck=[[700, 440]],
    collar=[[660, 490], [740, 510], [710, 560]], vest=[[700, 750], [750, 850], [680, 950], [780, 700], [640, 900]], band=[[700, 985], [600, 980]],
    sleeveN=[[600, 600], [560, 700], [480, 700], [400, 850], [330, 1000], [290, 1120], [270, 1200]], handN=[[200, 1380], [160, 1440], [230, 1330], [150, 1420]],
    sleeveF=[[850, 880], [950, 950], [1020, 1020], [1050, 1080]], handF=[[1120, 1140], [1170, 1200], [1220, 1250], [1090, 1120]],
    legN=[[480, 1500], [450, 1700], [350, 1850], [250, 2000], [180, 2150], [480, 1350]], legF=[[700, 1400], [850, 1550], [1000, 1650], [1050, 1800], [950, 2000], [900, 2150], [550, 1150]],
    bootN=[[60, 2300], [180, 2370], [270, 2410]], bootF=[[850, 2330], [900, 2360], [1050, 2360], [1130, 2380]]), LW, LUJ)
LW3 = ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "band", "vest", "handN", "sleeveN", "neck", "collar", "hair", "ear", "earring", "face"]
key("teller", "walk3", 250, 370, dict(
    hair=[[250, 100], [150, 250], [300, 60], [220, 360]], face=[[400, 260], [430, 300], [350, 360], [380, 190]], ear=[[265, 310]], earring=[[262, 325]], neck=[[360, 440]],
    collar=[[260, 510], [350, 520], [330, 560]], vest=[[200, 650], [300, 700], [350, 800], [250, 900], [300, 850], [200, 800]], band=[[250, 980], [350, 990]],
    sleeveN=[[130, 700], [130, 900], [150, 1100], [190, 1230], [160, 1270]], handN=[[190, 1400], [200, 1500], [160, 1580], [220, 1330]],
    sleeveF=[[430, 1120], [450, 1230], [470, 1280]],
    legN=[[80, 1400], [90, 1800], [100, 2100], [100, 2300], [200, 1100], [300, 1100]], legF=[[500, 1400], [620, 1550], [520, 1700], [430, 1850], [380, 1500]],
    bootN=[[150, 2450], [300, 2480], [80, 2470]], bootF=[[330, 2050], [430, 2150], [520, 2230]]), LW3, dict(vest=["sleeveN", "handN", "sleeveF"], legN=["handN"], legF=["handN"]))
key("teller", "walk4", 650, 365, dict(
    hair=[[570, 100], [500, 250], [660, 70], [550, 350], [620, 400]], face=[[800, 300], [840, 330], [780, 380], [800, 200]], ear=[[690, 320]], earring=[[690, 322]], neck=[[740, 450], [730, 480]],
    collar=[[700, 500], [780, 520], [750, 570]], vest=[[820, 700], [850, 800], [700, 950], [780, 900], [600, 800]], band=[[650, 985], [750, 990]],
    sleeveN=[[500, 800], [430, 950], [360, 1100], [330, 1180]], handN=[[330, 1380], [280, 1450], [300, 1300]],
    sleeveF=[[650, 600], [680, 700], [700, 760], [800, 900], [900, 980], [1000, 1060], [1050, 1120]], handF=[[1180, 1300], [1230, 1350], [1270, 1400], [1100, 1200]],
    legN=[[550, 1500], [400, 1800], [300, 2000], [200, 2150], [550, 1250]], legF=[[850, 1450], [950, 1700], [1050, 1900], [1150, 2150], [700, 1200]],
    bootN=[[80, 2330], [180, 2400], [230, 2500]], bootF=[[1170, 2470], [1300, 2430], [1400, 2370], [1200, 2400]]), LW, LUJ)
# carry (walking, two hands under a document box held at the belt; the vest band is hidden behind the box)
key("teller", "carry", 450, 425, dict(
    hair=[[300, 80], [180, 250], [190, 380], [640, 250]], face=[[480, 250], [520, 330], [430, 380], [500, 170], [560, 300]], ear=[[365, 320]], earring=[[385, 348]], neck=[[520, 490], [500, 500]],
    collar=[[400, 540], [550, 570], [520, 630], [470, 600]], vest=[[350, 700], [450, 850], [600, 800], [330, 950]],
    sleeveN=[[200, 700], [130, 850], [90, 1000], [100, 1150], [180, 1250], [300, 1330]], handN=[[400, 1380], [500, 1430], [450, 1470], [370, 1350]],
    sleeveF=[[720, 700], [750, 850], [780, 950]], handF=[[1050, 1400], [1000, 1450], [1080, 1330]],
    box=[[500, 990], [800, 980], [1000, 1000], [500, 1200], [800, 1250], [350, 1250], [600, 1400]],
    legN=[[230, 1700], [180, 2000], [120, 2300], [100, 2600]], legF=[[500, 1700], [600, 2000], [680, 2300], [750, 2600]],
    bootN=[[80, 2850], [150, 2900], [30, 2800]], bootF=[[750, 2850], [950, 2880], [1030, 2900]]),
    ["legN", "bootN", "legF", "bootF", "sleeveF", "vest", "sleeveN", "box", "handN", "handF", "neck", "collar", "hair", "ear", "earring", "face"],
    dict(vest=["sleeveN", "handN", "sleeveF", "box"], legN=["handN"], legF=["handN", "handF"]))
# take (standing in profile right, the near arm reaches out and takes an envelope; a stranger's hand and sleeve hold its far end at the crop's edge = void; one leg = "leg" / "boot")
key("teller", "take", 280, 415, dict(
    hair=[[200, 100], [120, 250], [300, 60], [150, 400], [80, 350]], face=[[440, 280], [470, 330], [400, 390], [430, 200]], ear=[[270, 320]], earring=[[283, 352]], neck=[[370, 470], [380, 500]],
    collar=[[300, 520], [380, 540], [340, 580]], vest=[[200, 700], [300, 800], [150, 950], [250, 1000], [450, 800]], band=[[250, 1100]],
    sleeveN=[[220, 720], [260, 850], [330, 960], [380, 1050], [500, 1120], [600, 1090], [690, 1060]], handN=[[850, 960], [930, 1000], [1000, 930]],
    envelope=[[1150, 950], [1300, 930], [1400, 960], [1250, 1000]], sleeveF=[[510, 1300], [520, 1420]], handF=[[525, 1580], [515, 1680]],
    leg=[[300, 1500], [250, 1900], [250, 2300], [300, 2650], [150, 1500], [250, 1200]], boot=[[150, 2870], [350, 2880], [440, 2900]],
    void=[[1550, 950], [1600, 1020], [1450, 980], [1800, 950], [1850, 900], [1700, 900]]),
    ["void", "leg", "boot", "handF", "sleeveF", "band", "vest", "sleeveN", "envelope", "handN", "neck", "collar", "hair", "ear", "earring", "face"],
    dict(vest=["sleeveN", "handN"], leg=["handF"], envelope=["void"]))


# =================== ROUND 2: cycles (talker-carry-walk.png, teller-umbrella-walk.png, teller-stair-climb-2.png) ===================
# carry1..4: the Talker's walk with the document box in both hands (contact, down, passing, up; profile facing right); box = a part of its own (hands under it)
TCU = dict(jacket=["sleeveN", "handN", "box", "sleeveF", "handF"], legN=["handN"], legF=["handN", "handF"])
TCO = ["legN", "bootN", "legF", "bootF", "jacket", "sleeveN", "box", "handN", "handF", "neck", "collar", "tie", "hair", "ear", "face"]
TCO3 = ["legN", "bootN", "legF", "bootF", "jacket", "sleeveN", "box", "handN", "handF", "neck", "collar", "tie", "hair", "ear", "face"]
key("talker", "carry1", 640, 428, dict(
    hair=[[620, 200], [570, 300], [760, 140], [840, 170]], face=[[780, 400], [840, 320], [780, 480]], ear=[[640, 350]], neck=[[660, 535]],
    collar=[[680, 610], [780, 570], [800, 640]], tie=[[770, 640], [800, 800], [820, 900]],
    jacket=[[400, 900], [660, 860], [940, 800], [560, 1500], [800, 1560], [660, 700], [860, 670], [850, 880], [890, 1580]],
    sleeveN=[[460, 800], [360, 1040], [340, 1180], [480, 1300], [588, 1350]],
    box=[[640, 1060], [800, 1040], [1000, 1020], [960, 1200], [1100, 1300], [1000, 1180], [700, 1280]],
    handN=[[660, 1380], [740, 1370], [800, 1420]], handF=[[1200, 1380], [1120, 1440], [1230, 1330]],
    legN=[[300, 2400], [460, 2000], [580, 1800], [260, 2660], [575, 1750], [600, 1900]], legF=[[720, 1800], [800, 2100], [940, 2500], [1080, 2760], [760, 1700], [820, 1780]],
    bootN=[[240, 2900], [360, 2940], [140, 2780]], bootF=[[1200, 2800], [1100, 2900], [1320, 2770]]), TCO, TCU)
key("talker", "carry2", 520, 415, dict(
    hair=[[460, 200], [400, 300], [640, 140], [450, 430], [712, 187]], face=[[640, 400], [700, 340], [600, 480]], ear=[[480, 360]], neck=[[540, 510]],
    collar=[[540, 600], [500, 570], [660, 580]], tie=[[630, 660], [650, 800], [660, 920]],
    jacket=[[500, 840], [820, 840], [260, 1400], [480, 740], [740, 740], [580, 1560], [740, 1580]],
    sleeveN=[[220, 900], [180, 1120], [160, 1220], [260, 1380], [437, 1362], [300, 800]],
    box=[[460, 1040], [800, 1040], [460, 1200], [600, 1280], [840, 1200], [1000, 1240]],
    handN=[[540, 1400], [620, 1460], [480, 1380]], handF=[[1040, 1380], [960, 1460]],
    legN=[[460, 2000], [300, 2300], [240, 2480], [400, 1750]], legF=[[680, 1800], [800, 1900], [720, 2200], [660, 2600]],
    bootN=[[240, 2660], [300, 2800], [140, 2560]], bootF=[[700, 2820], [820, 2860], [620, 2780]]), TCO, TCU)
key("talker", "carry3", 480, 426, dict(
    hair=[[500, 140], [380, 260], [640, 120], [440, 380], [685, 187]], face=[[600, 380], [660, 300], [580, 460], [690, 250]], ear=[[450, 320]], neck=[[520, 520]],
    collar=[[480, 580], [620, 580]], tie=[[600, 640], [630, 760], [640, 880]],
    jacket=[[440, 570], [380, 840], [760, 800], [480, 700], [700, 680], [380, 1520], [720, 1540]],
    sleeveN=[[180, 840], [140, 1040], [180, 1220], [340, 1300], [418, 1325], [220, 760]],
    box=[[440, 990], [880, 990], [440, 1160], [580, 1280], [810, 1150], [960, 1240]],
    handN=[[510, 1360], [590, 1400], [440, 1300]], handF=[[1000, 1380], [940, 1420]],
    legN=[[380, 1800], [320, 2200], [280, 2600], [340, 1660]], legF=[[680, 1760], [820, 1880], [660, 2200], [580, 2360]],
    bootN=[[340, 2840], [500, 2880], [240, 2820]], bootF=[[660, 2580], [540, 2500], [780, 2640]]), TCO3, TCU)
key("talker", "carry4", 680, 438, dict(
    hair=[[620, 200], [520, 300], [780, 100], [620, 400]], face=[[780, 340], [820, 240], [740, 420]], ear=[[610, 270]], neck=[[680, 470]],
    collar=[[620, 580], [760, 560]], tie=[[770, 600], [800, 740], [810, 840]],
    jacket=[[600, 540], [620, 660], [900, 700], [920, 840], [620, 1480], [820, 1490], [460, 1480]],
    sleeveN=[[360, 860], [320, 1040], [340, 1160], [480, 1300], [380, 800], [520, 660]],
    box=[[620, 960], [1020, 960], [620, 1120], [820, 1240], [1020, 1120], [1160, 1200]],
    handN=[[680, 1340], [760, 1380]], handF=[[1200, 1320], [1120, 1380]],
    legN=[[560, 1800], [420, 2100], [300, 2500], [220, 2660]], legF=[[740, 1800], [860, 2100], [980, 2500], [1060, 2700]],
    bootN=[[260, 2840], [140, 2780], [380, 2940]], bootF=[[1120, 2900], [1280, 2780], [1040, 2800]]), TCO, TCU)

# umbrella1..4: the Teller's walk under an open umbrella (the holding hand = handF on the handle, rigid with the umbrella; the near arm swings: sleeveN / handN)
UU = dict(vest=["sleeveN", "handN", "sleeveF", "handF"], legN=["handN"], legF=["handN", "handF"])
UO = ["umbrella", "legN", "bootN", "legF", "bootF", "handN", "sleeveN", "handF", "sleeveF", "band", "vest", "neck", "collar", "hair", "ear", "earring", "face"]
UO2 = ["umbrella", "legN", "bootN", "legF", "bootF", "handN", "sleeveN", "band", "vest", "sleeveF", "handF", "neck", "collar", "hair", "ear", "earring", "face"]
key("teller", "umbrella1", 640, 330, dict(
    umbrella=[[540, 330], [760, 230], [960, 250], [1180, 250], [1400, 380], [640, 440], [900, 440], [1160, 450], [1380, 430], [980, 60], [990, 700], [990, 900], [1000, 1130], [1003, 1160]],
    hair=[[620, 600], [580, 740], [800, 520], [640, 800]], face=[[840, 700], [880, 760], [800, 820], [890, 640]], ear=[[720, 740]], earring=[[726, 752]], neck=[[800, 860]],
    collar=[[780, 900], [850, 930], [850, 980]], vest=[[700, 1080], [800, 1160], [840, 1040], [880, 980]], band=[[760, 1290]],
    sleeveN=[[660, 1040], [560, 1240], [460, 1400], [420, 1500], [400, 1540]], handN=[[340, 1660], [380, 1720], [310, 1720]],
    sleeveF=[[940, 1170], [920, 1250]], handF=[[1000, 1060], [980, 1000], [1030, 1090]],
    legN=[[480, 2040], [280, 2300], [600, 1760]], legF=[[800, 1800], [960, 2000], [1080, 2300], [1160, 2480]],
    bootN=[[180, 2450], [120, 2540], [210, 2650]], bootF=[[1360, 2560], [1240, 2640], [1160, 2580]]), UO, UU)
key("teller", "umbrella2", 520, 330, dict(
    umbrella=[[320, 340], [600, 240], [840, 220], [1100, 260], [1300, 380], [500, 520], [800, 520], [1060, 530], [1300, 500], [860, 100], [840, 800], [850, 1000], [845, 1110]],
    hair=[[500, 660], [470, 800], [580, 600]], face=[[700, 760], [750, 700], [700, 840]], ear=[[570, 770]], earring=[[592, 820]], neck=[[660, 890]],
    collar=[[650, 940], [710, 980]], vest=[[580, 1080], [660, 1160], [620, 1240], [500, 1060]], band=[[620, 1410]],
    sleeveF=[[440, 1080], [460, 1260], [620, 1320], [720, 1280]], handF=[[850, 1150], [830, 1210], [880, 1110]],
    sleeveN=[[820, 1360], [900, 1440], [980, 1540], [1000, 1580]], handN=[[1040, 1660], [1090, 1740], [1000, 1640]],
    legF=[[680, 1900], [820, 2120], [700, 2400], [640, 2540]], legN=[[360, 2000], [240, 2300], [440, 2180]],
    bootN=[[180, 2520], [220, 2620], [120, 2420]], bootF=[[720, 2650], [840, 2670], [640, 2620]]), UO2, UU)
key("teller", "umbrella3", 480, 330, dict(
    umbrella=[[400, 300], [720, 180], [1040, 300], [500, 450], [800, 460], [1080, 460], [240, 440], [730, 700], [750, 1140], [724, 90]],
    hair=[[420, 580], [360, 720], [580, 510], [430, 770]], face=[[600, 660], [660, 700], [600, 760], [640, 620]], ear=[[480, 690]], earring=[[480, 716]], neck=[[550, 820]],
    collar=[[530, 860], [590, 900]], vest=[[460, 1060], [580, 1120], [520, 940], [620, 960]], band=[[520, 1250]],
    sleeveN=[[420, 1000], [300, 1200], [220, 1440], [190, 1520]], handN=[[140, 1680], [180, 1700], [100, 1720]],
    sleeveF=[[690, 1160], [650, 1190]], handF=[[750, 1050], [770, 1000], [720, 1090]],
    legN=[[400, 1600], [400, 2000], [380, 2400], [480, 2400]], legF=[[660, 1520], [800, 1680], [700, 1960], [760, 2060]],
    bootN=[[460, 2650], [580, 2660], [340, 2620]], bootF=[[640, 2340], [700, 2420], [560, 2260], [620, 2200]]), UO, dict(UU, legN=["handN"], legF=["handN"]))
key("teller", "umbrella4", 840, 340, dict(
    umbrella=[[600, 260], [1000, 160], [1360, 240], [700, 400], [1000, 380], [1400, 360], [1030, 600], [1044, 980], [1020, 30], [1170, 330], [1250, 300], [1035, 1100]],
    hair=[[660, 600], [620, 700], [800, 470], [700, 760]], face=[[880, 660], [930, 600], [880, 740]], ear=[[750, 670]], earring=[[780, 696]], neck=[[820, 790]],
    collar=[[820, 850], [880, 870]], vest=[[860, 980], [800, 1060], [900, 1120], [920, 1200]], band=[[840, 1250]],
    sleeveF=[[680, 1040], [660, 1180], [760, 1220], [920, 1140]], handF=[[1040, 1040], [1060, 1000], [1020, 1090]],
    sleeveN=[[1020, 1180], [1140, 1300], [1240, 1380]], handN=[[1340, 1460], [1400, 1520], [1300, 1440]],
    legN=[[520, 1700], [400, 2100], [320, 2260]], legF=[[760, 1600], [900, 1900], [1100, 2200], [1180, 2440]],
    bootN=[[240, 2520], [280, 2640], [200, 2440], [280, 2430]], bootF=[[1260, 2540], [1380, 2500], [1200, 2600]]), UO2, UU)

# ---- run ----
# ---- faces: eye / mouth marks of each key's own head (x4 crop px [cx, cy, w, h]); the tracer's auto-detect finds none on these panels ----
FACES = {"talker":{"walk1":{"eyes":[[970,246,49,23]],"mouth":[1020,353,70,10]},"walk2":{"eyes":[[974,251,48,24]],"mouth":[1025,360,71,10]},"walk3":{"eyes":[[425,234,42,26]],"mouth":[475,341,70,10]},"walk4":{"eyes":[[804,236,50,25]],"mouth":[853,342,69,10]},"kneel":{"eyes":[[1012,281,63,24]],"mouth":[1063,403,74,10]},"desk":{"eyes":[[622,244,59,22]],"mouth":[681,355,68,10]},"carry":{"eyes":[[721,220,54,22]],"mouth":[770,324,59,10]},"give":{"eyes":[[347,212,49,22]],"mouth":[398,321,71,10]}},"teller":{"stair":{"eyes":[[816,227,73,34]],"mouth":[882,335,86,14]},"kneel":{"eyes":[[1022,232,72,34]],"mouth":[1062,347,60,14]},"umbrella":{"eyes":[[679,575,69,33]],"mouth":[744,681,84,12]},"desk":{"eyes":[[527,249,81,36]],"mouth":[600,374,95,12]},"walk1":{"eyes":[[859,249,60,35]],"mouth":[919,351,80,13]},"walk2":{"eyes":[[793,231,60,36]],"mouth":[854,335,81,13]},"walk3":{"eyes":[[380,222,58,34]],"mouth":[441,326,81,13]},"walk4":{"eyes":[[813,222,58,35]],"mouth":[873,324,80,13]},"carry":{"eyes":[[507,244,79,34]],"mouth":[573,360,96,14]},"take":{"eyes":[[432,246,63,38]],"mouth":[500,362,91,13]}}}
FACES["talker"].update({"carry1": {"eyes": [[770, 296, 50, 22]], "mouth": [820, 416, 62, 10]}, "carry2": {"eyes": [[630, 314, 50, 22]], "mouth": [690, 426, 62, 10]},
    "carry3": {"eyes": [[610, 272, 50, 22]], "mouth": [650, 380, 62, 10]}, "carry4": {"eyes": [[770, 230, 50, 22]], "mouth": [810, 354, 62, 10]}})
FACES["teller"].update({"umbrella1": {"eyes": [[830, 660, 70, 34]], "mouth": [870, 754, 80, 12]}, "umbrella2": {"eyes": [[720, 714, 70, 34]], "mouth": [740, 826, 80, 12]},
    "umbrella3": {"eyes": [[600, 636, 70, 34]], "mouth": [636, 730, 80, 12]}, "umbrella4": {"eyes": [[920, 616, 70, 34]], "mouth": [930, 700, 80, 12]}})
for _w, _vs in FACES.items():
    for _v, _f in _vs.items(): KEYS_DATA[_w][_v].update(eyesPx=_f["eyes"], mouthPx=_f["mouth"])

if __name__ == "__main__":
    c = sys.argv[1]; a = sys.argv[2:]
    if c == "up":
        for who in CROPS:
            for v in CROPS[who]:
                if not a or f"{who}:{v}" in a or who in a: up(who, v)
    elif c == "cfg": print(write_cfg())
    elif c == "trace": trace(a)
    elif c == "finish":   # post + clean-ups on the existing trace files (idempotent; no retrace)
        for who in KEYS_DATA:
            for v in KEYS_DATA[who]:
                if not a or f"{who}:{v}" in a or who in a: print(who, v, end=": ", flush=True); finish(who, v)
