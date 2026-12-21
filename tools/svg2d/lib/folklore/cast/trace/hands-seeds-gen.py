# writes hands-seeds.json (sheet X1, 5 hand macros) for trace_vt.py. Seeds are read off the `hands-prep.py grid` pictures
# in GRID px; this converts them to the view's x4 crop px (seedScale 4). Hpx = x4 px of one H (Calum's head height = 1):
# Calum's hand is 0.42 H long / index finger 0.07 H thick (DESIGN.md), Mama's hand 0.55 H; each drawing is sized from its
# own hand width. ANCHOR = the wrist point (grid px) a hand is placed/rotated about.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
B = {"index": [30, 170, 480, 450], "pocket": [545, 15, 990, 510], "knife": [1060, 20, 1420, 510], "stump": [225, 515, 545, 1005], "cuff": [620, 540, 1440, 1005]}
HP = {"index": 3143, "pocket": 2846, "knife": 3530, "stump": 4296, "cuff": 3084}
ANCH = {"index": (170, 300), "pocket": (721, 107), "knife": (1201, 269), "stump": (400, 872), "cuff": (1273, 748)}   # sheet px
V = {
 "index": dict(order=["sleeve", "cuff", "hand"], seeds=dict(
    sleeve=[(70, 330), (60, 160), (70, 600)], cuff=[(270, 420), (270, 250), (270, 560), (320, 90)],
    hand=[(600, 300), (900, 150), (700, 450), (650, 550), (480, 350)]), s=2.622, cut={"hand": [(379, 0), (364, 700)]}),
 "pocket": dict(order=["coat", "buttons", "knife", "pocket", "sleeve", "cuff", "hand"], seeds=dict(
    coat=[(100, 760), (100, 1060), (330, 900), (330, 700), (770, 330), (620, 480), (940, 700), (880, 330), (60, 600), (160, 500)],
    buttons=[(160, 620), (165, 990)],
    knife=[(600, 700), (600, 600), (535, 520), (500, 650), (665, 650)],
    pocket=[(500, 900), (700, 950), (600, 780), (420, 780), (790, 780), (400, 1050)],
    sleeve=[(90, 150), (70, 320), (130, 400)], cuff=[(250, 200), (330, 360), (430, 170), (230, 320)],
    hand=[(560, 300), (700, 400), (520, 520), (600, 580), (680, 250)]), s=2.384),
 "knife": dict(order=["blade", "knife", "sleeve", "cuff", "hand"], seeds=dict(
    blade=[(730, 150), (700, 280), (690, 345)],
    knife=[(560, 700), (500, 850), (500, 960), (660, 410), (690, 405)],
    sleeve=[(60, 700), (100, 900), (60, 1050), (80, 800)], cuff=[(230, 700), (250, 900), (330, 1040), (230, 800)],
    hand=[(450, 450), (400, 700), (380, 880), (740, 520), (700, 650), (680, 780), (650, 900), (550, 320)]), s=2.408),
 "stump": dict(order=["sleeve", "cuff", "hand", "stump"], seeds=dict(
    sleeve=[(400, 1100), (250, 1100), (600, 1110)], cuff=[(330, 930), (480, 950), (600, 920), (260, 900)],
    hand=[(400, 760), (350, 800), (150, 700), (440, 250), (590, 250), (700, 350), (560, 650), (480, 780), (330, 760)],
    stump=[(320, 250), (310, 330)]), s=2.408),
 "cuff": dict(order=["calumArm", "sleeve", "cuff", "hand", "mamaSleeve"], seeds=dict(
    calumArm=[(500, 550), (420, 620), (350, 600)], sleeve=[(100, 300), (70, 430), (200, 330), (150, 600)],
    cuff=[(250, 420), (180, 520), (330, 360), (200, 600)],
    hand=[(800, 200), (550, 300), (700, 320), (440, 300), (900, 250), (480, 140), (600, 80)],
    mamaSleeve=[(1000, 400), (1030, 300), (1100, 450), (880, 420)]), s=1.439),
}
cfg = {"sheet": "/mnt/project-files/base-folklore/sheets/kelpie/X1-x4.png", "src": "/mnt/project-files/base-folklore/kelpie-cast/X1-x4-prep.png", "srcScale": 4, "views": {}}
for n, v in V.items():
    x0, y0, x1, y1 = B[n]; f = 4 / v["s"]
    ax, ay = ANCH[n]
    cut = {k: [[round(px * f), round(py * f)] for px, py in ab] for k, ab in V[n].get("cut", {}).items()}
    cfg["views"][n] = dict(cut=cut, box=B[n], seedScale=4, inkL=30, bgTol=12, Hpx=HP[n], cx=round((ax - x0) * 4), anchorY=round((ay - y0) * 4), freckles=False, lineGrow=1,
                           order=v["order"], Kdef=5, K={"knife": 8, "hand": 6}, seeds={k: [[round(px * f), round(py * f)] for px, py in pts] for k, pts in v["seeds"].items()})
json.dump(cfg, open(os.path.join(HERE, "hands-seeds.json"), "w"), indent=1)
print("ok", list(cfg["views"]))
