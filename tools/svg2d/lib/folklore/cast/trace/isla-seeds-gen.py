# Writes isla-seeds.json (box + seeds per view of sheet B1-b, x4 crop px, seedScale 4). Run: python3 isla-seeds-gen.py
import json
SRC = "/mnt/project-files/base-folklore/sheets/kelpie/prep/B1-b-x4-paper.png"   # paper recoloured by bigkids-prep.py
COMMON = {"seedScale": 4, "inkL": 14, "lineGrow": 0, "freckles": False,
  "smoothP": {k: v for k, v in {"legN": 7, "legF": 7, "leg": 7, "bootN": 7, "bootF": 7, "boot": 7, "face": 3, "ear": 3, "earN": 3, "earF": 3, "hair": 3,
    "handN": 7, "handF": 7, "hand": 7, "cap": 3, "jumper": 3, "collar": 3, "sleeveN": 3, "sleeveF": 3, "sleeve": 3, "braidN": 5, "braidF": 5, "braid": 5}.items()},
  "K": {"cap": 7, "hair": 6, "jumper": 7, "sleeveN": 6, "sleeveF": 6, "sleeve": 6, "legN": 4, "legF": 4, "leg": 4, "bootN": 4, "bootF": 4, "boot": 4,
        "handN": 3, "handF": 3, "hand": 3, "collar": 4, "neck": 4, "face": 4, "braidN": 4, "braidF": 4, "braid": 4},
  "open": {"jumper": 9}}
ORDER = ["legN", "legF", "bootN", "bootF", "jumper", "sleeveN", "sleeveF", "handN", "handF", "neck", "collar", "braidN", "braidF", "cap", "hair", "earN", "earF", "ear", "face"]
ORDER1 = ["leg", "boot", "jumper", "neck", "collar", "hand", "sleeve", "braid", "cap", "hair", "ear", "face"]
V = {}
def view(name, box, seeds, **kw):
    d = {"box": box, **COMMON, **kw}; d["seeds"] = seeds
    for k_ in ("K", "smoothP"):   # per-view overrides merge into the common table
        if k_ in kw: d[k_] = {**COMMON[k_], **kw[k_]}
    d["order"] = kw.pop("order", None) or [o for o in (ORDER1 if "boot" in seeds else ORDER) if o in seeds]
    V[name] = d
UNDER = {"jumper": ["sleeveF", "sleeveN", "handF", "handN", "braidF", "braidN"], "collar": ["braidF", "braidN"]}
view("front", [200, 15, 385, 410], {
  "cap": [[300, 90], [210, 170], [430, 170]], "hair": [[230, 230], [500, 260], [330, 130]], "face": [[340, 250], [340, 340], [410, 260], [430, 320], [270, 260], [250, 320]],
  "earN": [[240, 310]], "earF": [[480, 310]], "braidN": [[225, 420], [170, 470], [150, 490]], "braidF": [[480, 420], [540, 470], [590, 490]],
  "neck": [[340, 422]], "collar": [[300, 470], [420, 470]],
  "jumper": [[330, 600], [240, 780], [450, 780], [300, 950], [430, 950], [350, 560], [449, 605], [458, 667], [274, 654], [284, 591], [268, 700], [262, 740]] + [[x, y] for x in range(245, 500, 18) for y in (940, 975)],
  "sleeveN": [[200, 650], [200, 760], [200, 870], [225, 755], [231, 686], [219, 605], [162, 849]], "sleeveF": [[540, 650], [540, 760], [540, 870]],
  "handN": [[190, 950]], "handF": [[560, 950]], "legN": [[300, 1100], [300, 1250]], "legF": [[450, 1100], [450, 1250]],
  "bootN": [[250, 1350], [200, 1450]], "bootF": [[450, 1350], [520, 1450]]},
  under=UNDER, underRow=["jumper"], backing=["neck", "collar", "jumper"],
  cut={"sleeveF": [[462, 483], [515, 892]], "jumper": [[520, 892], [462, 483]]})   # the soft far-sleeve seam (no ink line) as one straight cut
view("tq", [525, 15, 680, 410], {
  "cap": [[140, 270], [275, 110], [400, 130]], "hair": [[350, 170], [254, 233], [206, 357]], "face": [[412, 275], [380, 330]], "ear": [[220, 302]],
  "braidN": [[100, 480], [150, 420]], "braidF": [[440, 430], [490, 470]], "neck": [[330, 426]], "collar": [[302, 453], [371, 467]],
  "jumper": [[330, 687], [275, 893], [330, 960], [412, 755]] + [[x, y] for x in range(268, 442, 12) for y in (925, 955, 985)],
  "sleeveN": [[150, 742], [137, 824], [165, 851], [206, 544], [185, 523], [250, 560], [235, 690], [227, 768]], "sleeveF": [[460, 742], [467, 858]], "handN": [[165, 947]], "handF": [[474, 934]],
  "legN": [[250, 1100], [213, 1236]], "legF": [[371, 1167], [364, 1263]],
  "bootN": [[206, 1373], [206, 1470]], "bootF": [[371, 1373], [467, 1456]]},
  under=UNDER, backing=["neck", "collar", "jumper"], bgTol=24,   # no underRow: the torso behind the near sleeve is a flat fill, not row stripes
  K={"legN": 2, "legF": 2},   # two fills only: the leg-top shadow band came out as its own fill with a pale gap and a step
  )   # no leg cut: the dark band under the hem is the leg's own shading (a cut at the hem line left a step + a pale seam)
view("profile", [830, 15, 985, 410], {
  "cap": [[206, 137], [300, 82], [137, 275]], "hair": [[330, 200], [300, 270], [255, 395]], "face": [[440, 275], [412, 371]], "ear": [[288, 300]],
  "braid": [[150, 430], [100, 480], [180, 440], [130, 470]], "neck": [[309, 398]], "collar": [[316, 460]], "jumper": [[302, 824], [220, 907], [344, 948], [190, 960], [220, 975]] + [[x, y] for x in (168, 184, 200, 214, 360, 374, 388, 402, 416, 430, 444, 458) for y in (940, 975, 990)],
  "sleeve": [[289, 824], [289, 866]], "hand": [[295, 948]], "leg": [[289, 1168], [295, 1264], [235, 1150]], "boot": [[275, 1374], [398, 1443]]},
  under={"jumper": ["sleeve", "hand", "braid"], "collar": ["braid"]}, backing=["neck", "collar", "jumper"],
  underClip={"jumper": [[225, 484], [395, 500], [430, 690], [458, 860], [468, 940], [468, 1005], [152, 1005], [152, 940], [158, 900], [172, 757], [192, 614]]})   # the torso silhouette read off the sheet (convex hull flared at the back hem)
view("back", [1140, 15, 1305, 410], Hpx=341, seeds={
  "cap": [[330, 100], [250, 250], [420, 250]], "hair": [[190, 260], [450, 260], [320, 350]], "braidN": [[170, 410], [110, 470]], "braidF": [[460, 410], [520, 470]],
  "neck": [[330, 420]], "collar": [[300, 460], [380, 460]], "jumper": [[330, 600], [240, 800], [430, 800], [300, 950], [400, 950]] + [[x, y] for x in range(184, 432, 14) for y in (925, 960, 990)],
  "sleeveN": [[130, 700], [110, 850], [185, 650], [190, 760]], "sleeveF": [[500, 700], [505, 800], [495, 860]], "handN": [[130, 940]], "handF": [[495, 950]],
  "legN": [[230, 1100], [230, 1250]], "legF": [[390, 1100], [390, 1250]], "bootN": [[200, 1350], [150, 1450]], "bootF": [[400, 1350], [470, 1450]]},
  under=UNDER, underRow=["jumper"], backing=["neck", "collar", "jumper"],
  cut={"legN": [[480, 1000], [150, 1000]], "legF": [[480, 1000], [150, 1000]]})
view("clap", [285, 410, 450, 740], {
  "cap": [[160, 120], [300, 50], [250, 200]], "hair": [[300, 100], [220, 230]], "face": [[350, 190], [320, 260]], "ear": [[200, 190]],
  "braid": [[150, 330], [100, 350]], "neck": [[300, 290]], "collar": [[300, 310]],
  "jumper": [[260, 600], [340, 650], [240, 740]], "sleeveN": [[260, 440], [300, 480], [430, 470]], "sleeveF": [[505, 490], [500, 540], [525, 440]],
  "handN": [[440, 390]], "handF": [[535, 380]], "legN": [[220, 900], [190, 1000]], "legF": [[410, 880], [420, 980]],
  "bootN": [[150, 1130], [130, 1220]], "bootF": [[380, 1130], [450, 1210]]},
  under={"jumper": ["sleeveN", "sleeveF", "handN", "handF"], "collar": ["braid"]}, backing=["neck", "collar", "jumper"])
RUN_UNDER = {"jumper": ["sleeveN", "sleeveF", "handN", "handF"]}
RUN_K = {"K": {"braidN": 3, "braidF": 3}, "smoothP": {"braidN": 5, "braidF": 5}}   # plump mid-brown plait lobes (fewer fills = no dark mush)
view("runA", [645, 410, 840, 740], Hpx=315, seeds={
  "cap": [[400, 100], [300, 200], [480, 200], [400, 230], [537, 247], [503, 262]], "hair": [[330, 255], [470, 255], [317, 272], [369, 315], [432, 296]], "braidN": [[200, 275], [260, 285], [212, 304], [297, 309]], "braidF": [[500, 275], [560, 300]],
  "collar": [[400, 340], [450, 345]], "jumper": [[400, 420], [330, 500], [300, 600], [260, 680], [420, 640], [520, 680]],
  "sleeveN": [[180, 420], [120, 480], [150, 525]], "sleeveF": [[520, 420], [570, 480]], "handN": [[110, 570]], "handF": [[660, 420]],
  "legN": [[330, 800], [335, 950], [330, 1060]], "legF": [[440, 740], [450, 780]], "bootN": [[290, 1180], [250, 1250]], "bootF": [[500, 850], [560, 950], [600, 1000]]},
  under=RUN_UNDER, underRow=["jumper"], backing=["collar", "jumper"], ribCut=[[555, 215, 600, 275]], **RUN_K)   # ribCut (isla-ribs.py): the shadow wedge outside the brim's lower right
view("runB", [1040, 410, 1225, 740], Hpx=315, seeds={
  "cap": [[380, 100], [280, 200], [460, 200], [523, 236], [490, 265]], "hair": [[320, 260], [430, 260]], "braidN": [[170, 270], [240, 290]], "braidF": [[470, 290], [520, 300], [470, 322]],
  "collar": [[330, 300], [380, 305]], "jumper": [[380, 420], [300, 550], [330, 680], [400, 640], [535, 412]],
  "sleeveN": [[180, 370], [110, 440]], "sleeveF": [[460, 400], [530, 440]], "handN": [[80, 570]], "handF": [[610, 430]],
  "legN": [[250, 680], [250, 790]], "legF": [[380, 740], [370, 900], [370, 1000]], "bootN": [[150, 770], [130, 860], [160, 880]], "bootF": [[380, 1100], [380, 1200]]},
  under=RUN_UNDER, underRow=["jumper"], backing=["collar", "jumper"], **RUN_K)
def head(name, box, hair, ear, braidN, braidF, nk=(540, 720)):
    view(name, box, {"cap": [[300, 200], [500, 150], [700, 120], [200, 450]], "hair": hair, "face": [[600, 450], [700, 600], [500, 500]], "ear": [ear],
      "braidN": braidN, "braidF": braidF, "neck": [list(nk)], "collar": [[450, 830], [650, 860]], "jumper": [[500, 1000], [400, 1050], [700, 1020]]},
      under={"collar": ["braidN", "braidF"], "jumper": ["braidN", "braidF"]}, backing=["neck", "collar", "jumper"], order=ORDER)
head("p1", [170, 735, 405, 1015], [[450, 250], [390, 420], [300, 600], [815, 290]], [340, 520], [[250, 730], [150, 830]], [[740, 730], [800, 830]])
head("p2", [485, 735, 710, 1015], [[450, 250], [390, 420], [300, 600], [800, 300]], [340, 520], [[240, 730], [120, 850]], [[720, 740], [800, 830]])
head("p3", [795, 735, 1015, 1015], [[450, 250], [370, 420], [270, 600], [770, 250]], [320, 520], [[200, 730], [90, 840]], [[700, 740], [780, 830]], (520, 720))
head("p4", [1100, 735, 1325, 1015], [[450, 250], [390, 420], [290, 600], [790, 300]], [340, 520], [[250, 730], [150, 830]], [[730, 740], [800, 830]])
json.dump({"sheet": "/mnt/project-files/base-folklore/sheets/kelpie/B1-b.png", "src": SRC, "srcScale": 4, "views": V}, open("isla-seeds.json", "w"), indent=0)
# python3 isla-seeds-gen.py --backing : after run_isla.sh, recolour every view's backing hull (trace_vt falls back to cape red when a view has no cape)
# to the jumper's main wool colour, so a raised sleeve never shows a red strip beside the torso. (Proposed for trace_vt.py: a "backingCol" option.)
import sys
if "--backing" in sys.argv:
    import gzip, os, re
    for n in V:
        f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "isla", n + ".json.gz")
        if not os.path.exists(f) or "backing" not in V[n]: continue
        d = json.load(gzip.open(f)); P = d["parts"]
        if "backing" not in P or "jumper" not in P: continue
        lum = lambda c: 0.299 * int(c[1:3], 16) + 0.587 * int(c[3:5], 16) + 0.114 * int(c[5:7], 16)
        area = {}
        for p in P["jumper"]["paths"]:
            nums = [float(v) for v in re.findall(r"-?\d+\.?\d*", p["d"])]; xs, ys = nums[0::2], nums[1::2]
            if xs and lum(p["fill"]) > 60: area[p["fill"]] = area.get(p["fill"], 0) + (max(xs) - min(xs)) * (max(ys) - min(ys))
        if not area: continue
        col = max(area, key=area.get)
        for p in P["backing"]["paths"]: p["fill"] = col
        with gzip.open(f, "wt") as o: json.dump(d, o, separators=(",", ":"))
        print(n, "backing ->", col)

# --face : after run_isla.sh, hand-placed cheek blush + freckles (the x4 upscale smoothed the sheet's freckles away; read off the sheet
# at 8x). [x, y] = x4 crop px. blush r in H (rx 1.9 r, ry 1.5 r), freckle r in H.
FACE = {
 "front": {"blush": [[292, 276], [442, 268]], "fr": [[272, 268], [288, 258], [282, 282], [432, 262], [448, 254], [450, 276]], "rb": 0.043, "rf": 0.0065},
 "tq": {"blush": [[331, 274]], "fr": [[312, 268], [328, 258], [322, 284]], "rb": 0.043, "rf": 0.0065},
 "profile": {"blush": [[408, 274]], "fr": [[392, 268], [408, 258], [402, 284]], "rb": 0.04, "rf": 0.0065},
 "p1": {"blush": [[555, 445], [808, 424]], "fr": [[529, 440], [582, 433], [555, 455], [800, 419], [820, 412], [824, 435]], "rb": 0.045, "rf": 0.0055},
 "p2": {"blush": [[535, 438], [800, 405]], "fr": [[505, 432], [555, 416], [541, 454], [790, 400], [808, 394], [812, 418]], "rb": 0.045, "rf": 0.0055},
 "p3": {"blush": [[510, 445], [775, 420]], "fr": [[484, 451], [536, 440], [510, 458], [755, 422], [774, 412], [792, 430]], "rb": 0.045, "rf": 0.0055},
 "p4": {"blush": [[540, 445], [795, 412]], "fr": [[505, 448], [550, 439], [580, 455], [775, 410], [795, 402], [800, 424]], "rb": 0.045, "rf": 0.0055}}
if "--face" in sys.argv:
    import gzip, os
    for n, F in FACE.items():
        f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "isla", n + ".json.gz")
        d = json.load(gzip.open(f)); cx, sole = d["origin"]; Hp = d["Hpx"]
        h = lambda x, y: (round((x - cx) / Hp, 4), round((sole - y) / Hp, 4))
        d["blush"] = [[*h(x, y), F["rb"]] for x, y in F["blush"]]
        d["freckles"] = [[*h(x, y), F["rf"]] for x, y in F["fr"]]
        with gzip.open(f, "wt") as o: json.dump(d, o, separators=(",", ":"))
        print(n, "face: blush", len(F["blush"]), "freckles", len(F["fr"]))

# --redfix : a part that borders the hat picks up hat-red pixels in its colour clusters (a red patch in the run collar, red in a plait's root):
# any red path of a part other than cap/hair/hand/backing takes that part's main fill (largest bbox area among its non-red, non-black fills).
if "--redfix" in sys.argv:
    import gzip, os, re
    isred = lambda c: int(c[1:3], 16) > 140 and int(c[1:3], 16) > 2.2 * int(c[3:5], 16) and int(c[5:7], 16) < 90
    lum_ = lambda c: 0.299 * int(c[1:3], 16) + 0.587 * int(c[3:5], 16) + 0.114 * int(c[5:7], 16)
    for n in V:
        f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "isla", n + ".json.gz")
        d = json.load(gzip.open(f)); ch = 0
        # the hat: every mid / dark red variant of cap and hair (the mottled blotch on the crown) takes the hat's main red (sheet: even red fill)
        hatred = lambda c: int(c[1:3], 16) > 120 and int(c[1:3], 16) > 2.2 * int(c[3:5], 16) and int(c[5:7], 16) < 90
        if "cap" in d["parts"]:
            ar = {}
            for p in d["parts"]["cap"]["paths"]:
                nums = [float(v) for v in re.findall(r"-?\d+\.?\d*", p["d"])]; xs, ys = nums[0::2], nums[1::2]
                if xs and hatred(p["fill"]): ar[p["fill"]] = ar.get(p["fill"], 0) + (max(xs) - min(xs)) * (max(ys) - min(ys))
            if ar:
                hat = max(ar, key=ar.get)
                for pn in ("cap", "hair"):
                    for p in d["parts"].get(pn, {"paths": []})["paths"]:
                        c_ = p["fill"]; r_, g_, b_ = (int(c_[i:i + 2], 16) for i in (1, 3, 5))
                        if c_ != hat and (hatred(c_) or (pn == "cap" and lum_(c_) >= 20 and r_ > 1.5 * g_ and b_ < 70)): p["fill"] = hat; ch += 1   # dark rib / shade scraps too: the ribs part (isla-ribs.py) draws the ribs solid
        if n[0] == "p" and "face" in d["parts"] and "cap" in d["parts"]:   # mouth-coloured scraps of the face part up on the crown (the p4 / p2 / p3 blotch): hat red
            hat_ = max((p_ for p_ in d["parts"]["cap"]["paths"] if hatred(p_["fill"])), key=lambda p_: len(p_["d"]))["fill"]
            for p in d["parts"]["face"]["paths"]:
                nums = [float(v) for v in re.findall(r"-?\d+\.?\d*", p["d"])]; ys = nums[1::2]
                r_, g_ = int(p["fill"][1:3], 16), int(p["fill"][3:5], 16)
                if ys and min(ys) > 800 and r_ > 120 and r_ > 1.8 * g_ and (r_ < 200 or g_ < 120): p["fill"] = hat_; ch += 1
        for pn, P in d["parts"].items():
            if pn.startswith("hand"):   # wool-coloured scraps inside a hand (the far cuff / hem seen past the fingers) take the skin colour
                sk = {}
                for p in P["paths"]:
                    nums = [float(v) for v in re.findall(r"-?\d+\.?\d*", p["d"])]; xs, ys = nums[0::2], nums[1::2]
                    if xs and int(p["fill"][1:3], 16) > 200: sk[p["fill"]] = sk.get(p["fill"], 0) + (max(xs) - min(xs)) * (max(ys) - min(ys))
                if sk:
                    m_ = max(sk, key=sk.get)
                    for p in P["paths"]:
                        r_, g_, b_ = (int(p["fill"][i:i + 2], 16) for i in (1, 3, 5))
                        if 90 < r_ < 175 and b_ < 80: p["fill"] = m_; ch += 1
                continue
            if not re.match(r"braid|collar|neck|jumper|sleeve|leg", pn): continue
            area = {}
            for p in P["paths"]:
                nums = [float(v) for v in re.findall(r"-?\d+\.?\d*", p["d"])]; xs, ys = nums[0::2], nums[1::2]
                if xs and not isred(p["fill"]) and int(p["fill"][3:5], 16) < 160 and lum_(p["fill"]) > 45: area[p["fill"]] = area.get(p["fill"], 0) + (max(xs) - min(xs)) * (max(ys) - min(ys))
            if not area: continue
            main = max(area, key=area.get)
            for p in P["paths"]:
                skin = re.match(r"jumper|sleeve", pn) and int(p["fill"][1:3], 16) > 170 and int(p["fill"][3:5], 16) > 90 and int(p["fill"][5:7], 16) < 150   # hand pixels in the wool (orange mark in the profile hem)
                if isred(p["fill"]) or skin: p["fill"] = main; ch += 1
        if ch:
            with gzip.open(f, "wt") as o: json.dump(d, o, separators=(",", ":"))
            print(n, "redfix", ch)
