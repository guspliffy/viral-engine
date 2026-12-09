# writes trace/boyk-seeds.json (boy K, sheet B3: six heads + shoulders). Seeds are x4 crop px (seedScale 4).
#   python3 boyk/make_seeds.py ; then  for v in front tq profile back shock scream: python3 trace_vt.py boyk-seeds.json $v boyk/$v.json.gz [debug.png]
import json
base = dict(seedScale=4, Hpx=1158, inkL=14, lineGrow=0, freckles=False,
  smoothP={"face": 3, "ear": 3, "earN": 3, "earF": 3, "hair": 3, "cap": 5},
  K={"cap": 6, "hair": 6, "jumper": 5, "collar": 4, "neck": 4, "face": 4}, open={"jumper": 9}, backing=["neck", "collar", "jumper"])
SH = {"neck": 0, "collar": 0, "jumper": 0}
V = {}
def v(name, box, seeds, order, **kw): V[name] = {**base, "box": box, "seeds": seeds, "order": order, **kw}
ORD = ["jumper", "neck", "collar", "cap", "hair", "ear", "face"]
v("front", [112, 27, 461, 473], {"cap": [[700, 100], [200, 500], [1150, 500], [333, 997], [1064, 995]], "hair": [[700, 250], [330, 550], [1070, 550]], "face": [[700, 700], [700, 1000]],
  "earN": [[190, 820]], "earF": [[1190, 820]], "neck": [[700, 1250]], "collar": [[700, 1450], [454, 1389], [928, 1390]], "jumper": [[300, 1700], [1100, 1700], [700, 1650], [1177, 1597], [377, 1726]]},
  ["jumper", "neck", "collar", "cap", "hair", "earN", "earF", "face"], eyesPx=[[539, 658, 55, 112], [890, 658, 57, 112]], mouthPx=[718, 937, 215, 30])
TQ = {"cap": [[300, 300], [150, 550], [600, 130], [120, 720], [225, 498], [200, 563]], "hair": [[880, 250], [1130, 300], [330, 560], [310, 1100], [973, 135], [992, 133], [419, 1069], [395, 1086]], "ear": [[380, 850]],
  "face": [[800, 700], [700, 900], [900, 1050], [1000, 500], [1042, 877], [1048, 996]], "neck": [[560, 1250], [800, 1290]], "collar": [[450, 1400], [800, 1480], [921, 1443]], "jumper": [[200, 1700], [700, 1720], [1100, 1700], [940, 1649], [899, 1750], [455, 1756], [734, 1692], [907, 1694], [468, 1777]]}
v("tq", [581, 26, 923, 473], TQ, ORD)
v("shock", [583, 530, 928, 987], TQ, ORD, eyesPx=[[838, 651, 60, 114], [1112, 621, 46, 114]], mouthPx=[1068, 993, 81, 99])
v("profile", [1054, 26, 1395, 473], {"cap": [[300, 300], [500, 600], [200, 800]], "hair": [[1100, 250], [1190, 340], [790, 600], [500, 1100], [450, 950]], "ear": [[560, 760]],
  "face": [[1040, 745], [900, 970], [900, 625], [1170, 857], [1206, 924]], "neck": [[600, 1250], [780, 1290]], "collar": [[500, 1400], [900, 1450], [1002, 1475]], "jumper": [[300, 1700], [900, 1700], [600, 1650], [1007, 1686], [1003, 1610], [695, 1757]]}, ORD)
v("scream", [1054, 528, 1416, 987], {"cap": [[300, 300], [150, 600], [600, 130], [130, 720]], "hair": [[1000, 250], [1150, 300], [330, 700], [440, 1150], [591, 316]], "ear": [[450, 850]],
  "face": [[800, 500], [1000, 350], [900, 1100], [700, 700], [1048, 872], [1290, 800], [1307, 813]], "neck": [[650, 1280], [900, 1330]], "collar": [[500, 1450], [900, 1500]], "jumper": [[300, 1700], [800, 1750], [1200, 1700], [954, 1617], [998, 1669]]}, ORD, eyesPx=[[830, 547, 68, 114], [1113, 498, 54, 107]])
v("back", [110, 532, 467, 987], {"cap": [[700, 300], [250, 600], [1100, 600], [700, 800]], "hair": [[700, 1050], [500, 1100], [900, 1100]], "earN": [[200, 900]], "earF": [[1150, 900]],
  "neck": [[700, 1230]], "collar": [[700, 1380]], "jumper": [[300, 1700], [700, 1700], [1150, 1700]]}, ["jumper", "neck", "collar", "earN", "earF", "cap", "hair"], cx=715)
json.dump({"sheet": "/mnt/project-files/base-folklore/sheets/kelpie/B3.png", "src": "/mnt/project-files/base-folklore/sheets/kelpie/prep/B3-x4-paper.png", "srcScale": 4, "views": V},
  open(__file__.rsplit("/boyk/", 1)[0] + "/boyk-seeds.json", "w"), indent=1)
