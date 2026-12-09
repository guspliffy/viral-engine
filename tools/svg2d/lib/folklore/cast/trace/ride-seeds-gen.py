# Writes ride-seeds.json (box + seeds per drawing of sheet B2 "riding", x4 crop px, seedScale 4). Run inside trace/:  python3 ride-seeds-gen.py
# Then trace:  bash run_ride.sh side front mount wave push lean   (DBG=<dir> for debug pngs)   and   python3 ride-seeds-gen.py --post
# --post: recolour each view's backing hull to the jumper wool (as isla-seeds-gen.py --backing) and write "seat" (the beam-top point under the hips,
#         head units from the drawing's origin, y up) into each trace so ride.mjs can seat the rider on a surface.
# The grey beam of the sheet is traced as a part "beam" (so it does not leak into the legs) and is NOT drawn by ride.mjs.
import json, sys
SRC = "/mnt/project-files/base-folklore/sheets/kelpie/prep/B2-x4-paper.png"   # paper recoloured by ride-prep.py
COMMON = {"seedScale": 4, "inkL": 14, "lineGrow": 0, "freckles": False,
  "smoothP": {"leg": 7, "boot": 7, "hand": 7, "face": 3, "ear": 3, "hair": 3, "cap": 5, "braid": 5, "beam": 9},
  "K": {"cap": 6, "hair": 6, "jumper": 5, "sleeve": 4, "sleeveN": 4, "sleeveF": 4, "leg": 4, "legN": 4, "legF": 4, "boot": 4, "bootN": 4, "bootF": 4, "hand": 3, "handN": 3, "handF": 3,
        "collar": 4, "neck": 4, "face": 4, "braid": 4, "braidN": 4, "braidF": 4, "beam": 2},
  "open": {"jumper": 9}, "solidBoots": True}
V = {}
SEAT = {}
def view(name, box, seeds, seat, order, **kw):
    d = {"box": box, **COMMON, **kw}; d["seeds"] = seeds; d["order"] = ["beam"] + [o for o in order if o in seeds]; V[name] = d; SEAT[name] = seat
BEAM = [[250, 1300], [1500, 1300]]
# ---- 1 ride side (profile, faces screen-right, near leg hangs, far leg behind the beam)
view("side", [55, 28, 490, 490], {
  "cap": [[650, 200], [500, 150], [560, 300]], "hair": [[870, 100], [530, 230], [520, 420], [835, 170]], "face": [[900, 300], [960, 200], [850, 380], [1050, 330]], "ear": [[510, 360]],
  "braid": [[690, 500], [650, 560], [560, 600]], "neck": [[890, 440]], "collar": [[800, 520], [930, 540]],
  "jumper": [[700, 800], [600, 900], [500, 1050], [440, 1130], [880, 880], [700, 1000], [720, 1060]], "sleeve": [[880, 820], [950, 980], [980, 1090], [980, 640], [1045, 830], [1105, 1040]], "hand": [[1200, 1150]],
  "leg": [[850, 1100], [900, 1300], [900, 1400]], "boot": [[900, 1550], [950, 1750], [960, 1780], [1050, 1770]], "beam": BEAM + [[400, 1300], [803, 1237]]},
  seat=[700, 1165], order=["leg", "boot", "jumper", "neck", "collar", "hand", "sleeve", "braid", "cap", "hair", "ear", "face"],
  backing=["neck", "collar", "jumper"], under={"jumper": ["sleeve", "hand", "braid"], "collar": ["braid"]})
# ---- 2 ride 3/4 front (both legs hang, hands on the beam)
view("front", [550, 25, 965, 490], {
  "cap": [[650, 120], [600, 250], [780, 60]], "hair": [[800, 130], [700, 300], [1050, 130]], "face": [[850, 300], [950, 350], [1000, 250]], "earN": [[740, 360]],
  "braidN": [[640, 470], [560, 540]], "braidF": [[1060, 470], [1130, 540]], "neck": [[900, 490]], "collar": [[800, 530], [1000, 570]],
  "jumper": [[880, 800], [880, 950], [560, 1020], [500, 1100], [1100, 1080], [750, 1150], [740, 800], [760, 950]],
  "sleeveN": [[790, 1090]], "sleeveF": [[990, 800], [1010, 950], [1020, 1070], [1040, 700]],
  "handN": [[820, 1160]], "handF": [[1020, 1160]], "legN": [[600, 1130], [540, 1330], [500, 1450]], "legF": [[1100, 1150], [1200, 1330], [1180, 1450]],
  "bootN": [[430, 1650], [450, 1780]], "bootF": [[1150, 1650], [1250, 1760]], "beam": BEAM + [[800, 1330]]},
  seat=[860, 1180], order=["legN", "legF", "bootN", "bootF", "jumper", "sleeveN", "sleeveF", "handN", "handF", "neck", "collar", "braidN", "braidF", "cap", "hair", "earN", "face"],
  backing=["neck", "collar", "jumper"], under={"jumper": ["sleeveF", "sleeveN", "handF", "handN", "braidF", "braidN"], "collar": ["braidF", "braidN"]})
# ---- 3 mount, leg over (lies forward along the back, palms down, boots trail behind)
view("mount", [1020, 30, 1480, 400], {
  "cap": [[1150, 100], [1060, 250]], "hair": [[1330, 120], [1250, 300], [1220, 400]], "face": [[1420, 300], [1450, 230]], "ear": [[1290, 350]],
  "braid": [[1130, 490], [1080, 560], [1020, 520]], "neck": [[1380, 470]], "collar": [[1300, 560], [1400, 540]],
  "jumper": [[1150, 700], [1000, 800], [900, 950], [1000, 1050], [1250, 700]], "sleeveN": [[1180, 800], [1200, 950], [1150, 1060]], "sleeveF": [[1300, 800], [1320, 950], [1300, 1060]], "hand": [[1300, 1150]],
  "leg": [[700, 1050], [900, 1130], [600, 1100]], "boot": [[150, 1130], [330, 1070], [100, 1120]], "beam": BEAM + [[1000, 1300], [900, 1172]]},
  seat=[700, 1160], order=["leg", "boot", "jumper", "neck", "collar", "sleeveF", "sleeveN", "hand", "braid", "cap", "hair", "ear", "face"],
  backing=["neck", "collar", "jumper"], under={"jumper": ["sleeveF", "sleeveN", "hand", "braid"], "collar": ["braid"]})
# ---- 4 ride + wave back (3/4, near arm raised: sleeveN + handN)
view("wave", [55, 522, 490, 1003], {
  "cap": [[700, 100], [560, 230]], "hair": [[680, 200], [1000, 170], [660, 330], [870, 100]], "face": [[850, 330], [900, 480], [880, 360], [880, 380], [1030, 530]], "ear": [[1005, 265]],
  "braidN": [[620, 630], [560, 690]], "braidF": [[1010, 440], [1110, 520]], "collar": [[880, 520], [950, 560]],
  "jumper": [[760, 800], [700, 1000], [820, 1000], [700, 1100], [800, 1120], [900, 1090]],
  "sleeveN": [[700, 520], [600, 430], [500, 340], [450, 290]], "sleeveF": [[960, 700], [1020, 880], [1070, 1060], [940, 850]], "handN": [[420, 170], [360, 200]], "handF": [[1150, 1150]],
  "leg": [[900, 1150], [950, 1300], [900, 1400]], "boot": [[900, 1600], [1000, 1780], [950, 1840]], "beam": BEAM + [[400, 1300]]},
  seat=[780, 1195], order=["leg", "boot", "jumper", "sleeveF", "handF", "collar", "braidN", "braidF", "sleeveN", "handN", "cap", "hair", "ear", "face"],
  backing=["collar", "jumper"], under={"jumper": ["sleeveF", "sleeveN", "handF", "handN", "braidF", "braidN"], "collar": ["braidF", "braidN"]})
# ---- 5 push-off, palms stuck (crouched, hands on the beam, "oh")
view("push", [550, 522, 965, 900], {
  "cap": [[1000, 70], [700, 280], [1100, 130]], "hair": [[960, 190], [820, 330]], "face": [[1000, 450], [1000, 350], [1150, 420]], "ear": [[790, 400]],
  "braidN": [[690, 450], [560, 480]], "braidF": [[1155, 480], [1210, 510]], "neck": [[895, 527]], "collar": [[900, 580], [1000, 610]],
  "jumper": [[850, 760], [480, 710], [560, 800], [820, 640]], "sleeveN": [[690, 900], [680, 1000], [700, 1080], [690, 800]], "sleeveF": [[1010, 900], [990, 1000], [940, 1100], [1040, 700]],
  "handN": [[693, 1169]], "handF": [[996, 1155]], "legN": [[433, 810], [380, 900], [600, 880]], "legF": [[1150, 830], [1100, 900], [850, 890]],
  "bootN": [[400, 1060], [440, 1100]], "bootF": [[1100, 1060], [1120, 1130]], "beam": BEAM + [[800, 1330]]},
  seat=[800, 1200], order=["legF", "bootF", "legN", "bootN", "jumper", "neck", "collar", "handF", "sleeveF", "handN", "sleeveN", "braidN", "braidF", "cap", "hair", "ear", "face"],
  backing=["neck", "collar", "jumper"], under={"jumper": ["sleeveF", "sleeveN", "handF", "handN", "braidF", "braidN"], "collar": ["braidF", "braidN"]})
# ---- 6 lean back pulling, scream (3/4, head tipped back, both palms on the beam, legs hang)
view("lean", [1030, 522, 1480, 1003], {
  "cap": [[470, 290], [670, 100], [510, 430]], "hair": [[570, 190], [555, 300], [545, 400]], "face": [[900, 330], [800, 400], [870, 200]], "ear": [[600, 380]],
  "braidN": [[540, 510], [470, 580]], "braidF": [[940, 445], [1005, 500]], "neck": [[740, 450]], "collar": [[780, 500], [900, 520]],
  "jumper": [[780, 700], [720, 870], [600, 1000], [570, 1120], [900, 850]], "sleeveN": [[820, 650], [860, 800], [900, 930], [940, 1050]],
  "sleeveF": [[1000, 650], [1100, 800], [1180, 950], [1200, 1060]], "handN": [[1020, 1170]], "handF": [[1272, 1155]],
  "legN": [[585, 1280], [540, 1400], [520, 1530], [670, 1090]], "legF": [[1340, 1120], [1350, 1490]], "bootN": [[530, 1700], [500, 1830]], "bootF": [[1300, 1650], [1450, 1800]],
  "beam": BEAM + [[800, 1330]]},
  seat=[600, 1195], order=["legF", "bootF", "legN", "bootN", "jumper", "sleeveF", "handF", "neck", "collar", "sleeveN", "handN", "braidN", "braidF", "cap", "hair", "ear", "face"],
  backing=["neck", "collar", "jumper"], under={"jumper": ["sleeveF", "sleeveN", "handF", "handN", "braidF", "braidN"], "collar": ["braidF", "braidN"]})
if "--post" not in sys.argv:
    json.dump({"sheet": "/mnt/project-files/base-folklore/sheets/kelpie/B2.png", "src": SRC, "srcScale": 4, "views": V}, open("ride-seeds.json", "w"), indent=0)
else:
    import gzip, os, re
    for n in V:
        f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ride", n + ".json.gz")
        if not os.path.exists(f): continue
        d = json.load(gzip.open(f)); P = d["parts"]
        if "backing" in P and "jumper" in P:
            lum = lambda c: 0.299 * int(c[1:3], 16) + 0.587 * int(c[3:5], 16) + 0.114 * int(c[5:7], 16)
            area = {}
            for p in P["jumper"]["paths"]:
                nums = [float(v) for v in re.findall(r"-?\d+\.?\d*", p["d"] if isinstance(p["d"], str) else "")]; xs, ys = nums[0::2], nums[1::2]
                if xs and lum(p["fill"]) > 60: area[p["fill"]] = area.get(p["fill"], 0) + (max(xs) - min(xs)) * (max(ys) - min(ys))
            if area:
                col = max(area, key=area.get)
                for p in P["backing"]["paths"]: p["fill"] = col
                print(n, "backing ->", col)
        U = d["Hpx"]; ox, oy = d["origin"]; sx, sy = SEAT[n]
        x0, y0 = V[n]["box"][:2]
        d["seat"] = [round((sx - ox) / U, 4), round((oy - sy) / U, 4)]; print(n, "seat", d["seat"])
        with gzip.open(f, "wt") as o: json.dump(d, o, separators=(",", ":"))
