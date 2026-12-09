# The Teller's STAIR CLIMB cycle: stair1..stair4, traced from the Codex panel teller-stair-climb-2.png (one step in 4 poses; one drawing per phase, the same limited animation as her walk and umbrella cycles).
#   python3 teller-stair-gen.py cfg [stair1 ..]      write trace/teller-stair-seeds.json (the 4 views' configs: the line settings of talker-teller-gen.py / bases-gen.py LINE SETTINGS)
#   python3 teller-stair-gen.py trace [stair1 ..]    cfg, then trace each key and finish it (talker-teller-gen.py finish: line colour, clean-ups) (bases-gen.py `_tracer`: trace_crime.py + the shared line patch, neither edited) -> teller-body/stairN.json.gz (+ debug png in TT_DBG)
# Panel crops + x4 upscales: talker-teller-gen.py CROPS ("stair1".."stair4", /mnt/project-files/base-crime/codex/x4/teller-stair<N>.png).
# The climber faces right, climbs ONE step over the 4 poses, the far hand (handF) rests on a wooden rail; the near arm (sleeveN / handN) hangs. legN = the trailing leg (it stays on the lower step in 1, 2, 4;
# in 3 it is the stance leg while legF swings up), legF = the leading leg. The stair, rail, balusters, the small block between steps 2 and 3 (poses 1-2: the front foot rests on it) and the floor line
# are the undrawn part "void": claimed so no figure part grows into them. The leg passes IN FRONT of the rail and the balusters, so no leg part is hidden by them; where the rail shows between the thighs
# (poses 3-4) it is void, and seeds sit on both sides of every baluster / rail crossing so the trouser colour never leaks into them.
# Seeds below are read off the panel crops at the preview size (display px of the x4 image, width 1266 / 1284 / 1217 / 1246) and scaled to the x4 px of the crop by SC.
import importlib.util, json, os, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("tt", f"{HERE}/talker-teller-gen.py"); TT = importlib.util.module_from_spec(_s); _s.loader.exec_module(TT)
SC = {1: 1.09, 2: 1.09, 3: 1.15, 4: 1.14}
D = {}   # key number -> part -> [(x, y) display px]
D[1] = dict(
 hair=[(350,130),(300,230),(505,75),(450,60)], face=[(500,200),(535,260),(470,170),(550,170)], ear=[(405,230)], earring=[(386,243)], neck=[(440,335),(470,360)],
 collar=[(390,355),(500,400),(470,430)], vest=[(420,520),(400,620),(500,600),(350,420)], band=[(400,705),(340,700),(450,715)],
 sleeveN=[(300,450),(240,600),(190,780),(200,915)], handN=[(190,1020),(210,1070),(165,1000)],
 sleeveF=[(550,480),(530,640),(620,680),(740,700)], handF=[(840,680),(900,690),(930,700)],
 legN=[(350,800),(300,1000),(230,1300),(150,1650)], legF=[(560,1000),(600,1100),(560,1250),(450,1420),(530,990)],
 bootN=[(180,1765),(280,1780),(130,1720)], bootF=[(470,1520),(400,1480),(540,1560),(440,1420)],
 void=[(600,925),(60,1830),(600,1830),(1000,1830),(760,830),(950,730),(1100,600),(1190,550),(745,1000),(745,1200),(745,1350),(935,820),(935,1000),(935,1200),(1122,700),(1122,900),(1122,1100),
       (1100,1170),(1100,1250),(1000,1300),(1000,1390),(900,1470),(900,1560),(800,1650),(800,1740),(520,1600),(500,1700),(300,1900),(700,1900),(1100,1900),(1200,1250),(1200,1700),(50,1900),(430,1590),(600,1590)])
D[2] = dict(
 hair=[(370,100),(330,230),(520,50),(440,260)], face=[(520,200),(560,170),(560,250)], ear=[(420,205)], earring=[(432,222)], neck=[(470,320),(500,345)],
 collar=[(440,340),(545,390),(505,420)], vest=[(480,500),(420,430),(560,500),(470,600)], band=[(440,680),(500,700)],
 sleeveN=[(340,450),(290,600),(230,780),(240,890)], handN=[(230,1000),(250,1050),(200,980)],
 sleeveF=[(595,470),(580,600),(650,660),(770,680)], handF=[(880,680),(930,690),(960,700)],
 legN=[(400,800),(340,1000),(250,1300),(150,1600)], legF=[(590,950),(560,1100),(660,1020),(600,1300),(540,1400)],
 bootN=[(200,1770),(290,1780),(130,1740)], bootF=[(580,1530),(500,1500),(630,1535),(490,1440)],
 void=[(700,880),(60,1830),(500,1820),(1000,1830),(900,760),(1100,650),(1200,560),(775,1000),(775,1200),(775,1350),(960,850),(960,1050),(960,1200),(1145,700),(1145,900),(1145,1050),(1150,1200),(1100,1350),(1000,1420),(1000,1550),(900,1550),(850,1650),(850,1750),(570,1590),(500,1700),(300,1900),(700,1900),(1100,1900),(1230,1250),(1230,1700),(60,1900),(380,1640)])
D[3] = dict(
 hair=[(360,100),(320,230),(480,50),(430,250)], face=[(500,200),(540,160),(530,250)], ear=[(418,200)], earring=[(408,215)], neck=[(460,300),(490,330)],
 collar=[(430,335),(500,365),(490,400)], vest=[(440,480),(400,430),(520,500),(450,600)], band=[(440,655),(500,660)],
 sleeveN=[(330,480),(270,600),(240,780),(245,850)], handN=[(230,1000),(250,1050),(210,980)],
 sleeveF=[(585,450),(590,580),(660,670),(740,735)], handF=[(840,740),(900,720),(930,760)],
 legN=[(400,850),(330,1100),(300,1300),(260,1500)], legF=[(540,850),(620,950),(690,1050),(600,1130),(560,1220)],
 bootN=[(250,1620),(380,1630),(320,1645)], bootF=[(530,1340),(480,1390),(600,1440),(430,1340)],
 void=[(780,870),(100,1835),(600,1835),(700,1665),(1010,735),(745,1100),(480,1060),(1100,640),(1170,600),(740,1200),(740,1350),(915,850),(915,1050),(915,1200),(1090,750),(1090,950),(1090,1100),
       (1100,1230),(1100,1270),(1000,1350),(1000,1420),(900,1530),(900,1600),(800,1700),(800,1780),(500,1550),(450,1700),(300,1900),(700,1900),(1100,1900),(1170,1250),(1170,1700),(60,1900)])
D[4] = dict(
 hair=[(360,100),(320,230),(480,50),(430,250)], face=[(500,200),(540,160),(530,250)], ear=[(420,210)], earring=[(416,232)], neck=[(460,310),(490,330)],
 collar=[(430,345),(500,370),(490,400)], vest=[(440,480),(400,430),(520,500),(450,600)], band=[(450,677),(500,680)],
 sleeveN=[(330,480),(260,600),(240,780),(245,870)], handN=[(230,1000),(250,1050),(210,980)],
 sleeveF=[(585,450),(590,580),(660,670),(740,710)], handF=[(840,720),(890,710),(930,745)],
 legN=[(400,850),(330,1100),(290,1300),(250,1500)], legF=[(540,850),(650,930),(740,1000),(600,1140),(570,1230)],
 bootN=[(230,1610),(370,1630),(300,1650)], bootF=[(560,1410),(520,1390),(650,1430),(600,1380)],
 void=[(780,850),(100,1840),(600,1840),(700,1670),(1010,725),(743,1110),(755,1435),(1100,620),(1170,590),(740,1150),(740,1300),(915,850),(915,1050),(915,1200),(1090,750),(1090,950),(1090,1100),
       (1100,1220),(1100,1270),(1000,1360),(1000,1420),(900,1520),(900,1600),(800,1700),(800,1780),(500,1550),(450,1700),(300,1900),(700,1900),(1100,1900),(1170,1250),(1170,1700),(60,1900)])

LUJ = dict(vest=["sleeveN", "handN", "sleeveF", "handF"], legN=["handN"], legF=["handN", "handF"])
ORDER = ["void", "legN", "bootN", "legF", "bootF", "handN", "sleeveN", "handF", "sleeveF", "band", "vest", "neck", "collar", "hair", "ear", "earring", "face"]
# per key: x origin cx (x4 crop px), Hpx (head height, crown to chin, x4 px), the eye / mouth marks [cx, cy, w, h]
META = {}
# cx = the planted (near) foot's centre (the figure's x origin), y origin = its sole; Hpx = head height measured per key on the traced face (the panel's heads differ by 2.5 %)
META = {1: dict(cx=226, Hpx=309, eyes=[[505, 184, 66, 32], [598, 184, 34, 36]], mouth=[560, 271, 64, 14]),
        2: dict(cx=232, Hpx=304, eyes=[[560, 164, 66, 32], [640, 162, 34, 36]], mouth=[600, 249, 66, 14]),
        3: dict(cx=417, Hpx=301, eyes=[[555, 169, 66, 32], [635, 168, 34, 36]], mouth=[602, 252, 66, 14]),
        4: dict(cx=362, Hpx=308, eyes=[[570, 182, 66, 32], [642, 186, 34, 36]], mouth=[612, 270, 66, 14])}
# seeds placed on the x4 crop px directly (found on the first debug images): paper slivers between the arm and the body / under the forearm / the rail under the thigh (void), the hair strand
# in front of the cheek, the heel and sole strips of the shoes (dark regions between line strokes, they would join the nearest part)
X4 = {1: dict(void=[(327, 733), (326, 751), (843, 804), (433, 1163), (32, 2020), (416, 346)], bootF=[(395, 1669), (528, 1721)]),
      2: dict(void=[(376, 725), (362, 758), (481, 1117), (371, 1820), (460, 328)], hair=[(658, 275)]),
      3: dict(void=[(844, 1673), (415, 687), (376, 794), (375, 808)], bootN=[(298, 1904), (415, 1910)], legN=[(575, 900), (555, 980)]),
      4: dict(void=[(570, 1180), (540, 1205), (401, 736), (813, 857)], hair=[(659, 295), (425, 235), (440, 290), (458, 320), (430, 330)])}
def seeds_of(n):
    d = {k: [[round(x * SC[n]), round(y * SC[n])] for x, y in v] for k, v in D[n].items()}
    for k, v in X4[n].items(): d[k] = d[k] + [list(p) for p in v]
    return d
def write_cfg(only=None):
    p = f"{HERE}/teller-body-seeds.json"; cfg = json.load(open(p)); base = cfg["views"]["stair"]
    out = {k: v for k, v in cfg.items() if k != "views"}; out["views"] = {}
    for n in (1, 2, 3, 4):
        m = META[n]
        d = dict(cx=m["cx"], Hpx=m["Hpx"], seeds=seeds_of(n), order=ORDER, under=LUJ, eyesPx=m["eyes"], mouthPx=m["mouth"])
        v = TT.kv("teller", f"stair{n}", base, d); v.update(TT.LINE); v["K"] = {**v["K"], **TT.KEY_K["teller"]}   # review-2: flat vest / sleeves / trousers (talker-teller-gen.py KEY_K)
        v.pop("floorShadow", None)   # the stair is claimed by void seeds; the floor-shadow colour (a warm tan) would turn the lowest tread and riser into paper and let stray bits join the shoe
        out["views"][f"stair{n}"] = v
    json.dump(out, open(f"{HERE}/teller-stair-seeds.json", "w"), indent=0)
def trace(items):
    write_cfg(); os.makedirs(TT.DBG, exist_ok=True)
    for n in (1, 2, 3, 4):
        v = f"stair{n}"
        if items and v not in items: continue
        print(v, end=": ", flush=True)
        subprocess.check_call([sys.executable, f"{HERE}/bases-gen.py", "_tracer", f"{HERE}/teller-stair-seeds.json", v, f"{HERE}/teller-body/{v}.json", f"{TT.DBG}/teller-{v}.png"], cwd=HERE)
        TT.finish("teller", v)   # the file's `line` + exact line colour, floor flecks, slivers, sleeve / vest colour clean-up (talker-teller-gen.py)
if __name__ == "__main__":
    c, a = sys.argv[1], sys.argv[2:]
    if c == "cfg": write_cfg()
    elif c == "trace": trace(a)
