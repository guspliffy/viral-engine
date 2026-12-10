# Kelpie walk sheet K4-b: prep steps for trace_vt.py (one-off helper; the K1 helper kelpie-prep.py is exec'd for its joint measurer, not edited).
#   python3 kelpie-walk-prep.py paper                 recolour the warm paper of a COPY of K4-b-x4.png
#   python3 kelpie-walk-prep.py grid <view> <out.png> the view's box with a labelled grid in SHEET px
#   python3 kelpie-walk-prep.py seeds                 kelpie-walk-seeds.json (hand strokes + auto weed/mane/tail)
#   python3 kelpie-walk-prep.py joints                measure joints -> kelpie-walk-joints.json (same method as kelpie-prep.py)
# views: w1 w2 w3 w4 (side walks, drawings 1-4) and f6 (front, drawing 6). Drawing 5 (3 legs) is NOT traced (FABLE-CHECK Part 2B).
import cv2, numpy as np, json, sys, os, gzip, re
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = "/mnt/project-files/base-folklore/sheets/kelpie/K4-b-x4.png"
PREP = "/mnt/project-files/base-folklore/kelpie-cast/K4-b-x4-prep.png"
BOX = json.load(open(HERE + "/kelpie-walk-boxes.json")) if os.path.exists(HERE + "/kelpie-walk-boxes.json") else {}
VIEWS = list(BOX)
cmd = sys.argv[1] if len(sys.argv) > 1 else ""
if cmd == "paper":
    im = cv2.imread(SRC); lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    p = cv2.cvtColor(np.uint8([[[190, 222, 254]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
    m = np.linalg.norm(lab - p, axis=2) < 12
    im[m] = (224, 237, 250); os.makedirs(os.path.dirname(PREP), exist_ok=True); cv2.imwrite(PREP, im); print("wrote", PREP, m.mean())
elif cmd == "grid":
    v = sys.argv[2]; x0, y0, x1, y1 = BOX[v]; im = cv2.imread(PREP if os.path.exists(PREP) else SRC)[y0 * 4:y1 * 4, x0 * 4:x1 * 4]
    s = min(1180 / (x1 - x0), 1180 / (y1 - y0)); im = cv2.resize(im, None, fx=s / 4, fy=s / 4, interpolation=cv2.INTER_AREA)
    for X in range((x0 // 25 + 1) * 25, x1, 25):
        u = int((X - x0) * s); cv2.line(im, (u, 0), (u, im.shape[0]), (255, 255, 255) if X % 100 == 0 else (150, 150, 150), 1)
        if X % 50 == 0: cv2.putText(im, str(X), (u + 2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 0, 255), 1)
    for Y in range((y0 // 25 + 1) * 25, y1, 25):
        w = int((Y - y0) * s); cv2.line(im, (0, w), (im.shape[1], w), (255, 255, 255) if Y % 100 == 0 else (150, 150, 150), 1)
        if Y % 50 == 0: cv2.putText(im, str(Y), (2, w - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 0, 255), 1)
    cv2.imwrite(sys.argv[3], im); print(im.shape)
elif cmd == "seeds":
    # strokes in the `grid` pictures' px (unit "grid": crop x4 px = p * 4 / s, s = grid picture scale); hoof / weed / mane / tail auto as in kelpie-prep.py
    ST = {
      "w1": dict(Hpx=187, strokes=dict(
        head=[[(1060, 330), (1100, 360), (1120, 390)]], earN=[[(1035, 245)]], earF=[[(1060, 247)]],
        neck=[[(900, 270), (960, 285), (1000, 310)]], fore=[[(690, 330), (740, 390), (720, 440), (780, 330)]],
        barrel=[[(450, 330), (520, 370), (580, 390), (620, 420)]], hind=[[(330, 300), (350, 360), (310, 420)]],
        legHN=[[(290, 500), (260, 560), (245, 640), (238, 720)]], legHF=[[(410, 430), (380, 520), (375, 560), (400, 620), (430, 690), (440, 720)]],
        legFN=[[(690, 470), (675, 530), (655, 600), (648, 680), (645, 740)]], legFF=[[(760, 495), (840, 485), (878, 520), (860, 580), (830, 625)]],
        bootHN=[[(245, 765)]], bootHF=[[(460, 765)]], bootFN=[[(660, 770)]], bootFF=[[(795, 655)]])),
      "w2": dict(Hpx=187, strokes=dict(
        head=[[(1090, 340), (1110, 385), (1125, 410)]], earN=[[(1040, 245)]], earF=[[(1067, 250)]],
        neck=[[(900, 270), (950, 290), (990, 310)]], fore=[[(700, 330), (740, 400), (720, 440), (780, 340)]],
        barrel=[[(450, 340), (520, 380), (590, 400), (640, 430)]], hind=[[(330, 330), (350, 390), (300, 420)]],
        legHN=[[(300, 480), (250, 510), (232, 540), (260, 600), (262, 640), (235, 700)]], legHF=[[(430, 460), (400, 520), (370, 570), (385, 640), (410, 700), (420, 740)]],
        legFN=[[(670, 520), (655, 580), (640, 640), (630, 700), (625, 750)]], legFF=[[(740, 490), (760, 550), (790, 610), (815, 680), (830, 720)]],
        bootHN=[[(240, 705)]], bootHF=[[(435, 775)]], bootFN=[[(635, 785)]], bootFF=[[(860, 775)]])),
      "w3": dict(Hpx=187, strokes=dict(
        head=[[(1100, 340), (1120, 390), (1130, 410)]], earN=[[(1043, 250)]], earF=[[(1068, 250)]],
        neck=[[(900, 270), (960, 290), (1000, 310)]], fore=[[(690, 330), (740, 400), (700, 440), (770, 340)]],
        barrel=[[(440, 350), (520, 390), (600, 400), (640, 430)]], hind=[[(320, 330), (340, 390), (300, 430)]],
        legHN=[[(280, 470), (240, 540), (230, 620), (225, 700), (232, 740)]], legHF=[[(420, 450), (380, 520), (360, 570), (380, 630), (420, 700), (450, 740)]],
        legFN=[[(680, 500), (660, 560), (640, 620), (635, 700), (645, 740)]], legFF=[[(760, 490), (830, 500), (870, 530), (850, 590), (810, 650)]],
        bootHN=[[(235, 775)]], bootHF=[[(455, 775)]], bootFN=[[(655, 780)]], bootFF=[[(785, 670)]])),
      "w4": dict(Hpx=187, strokes=dict(
        head=[[(1110, 340), (1130, 385), (1140, 410)]], earN=[[(1050, 245)]], earF=[[(1075, 250)]],
        neck=[[(900, 290), (960, 300), (1000, 320)]], fore=[[(700, 350), (740, 400), (700, 440), (770, 340)]],
        barrel=[[(460, 350), (530, 390), (600, 400), (650, 440)]], hind=[[(330, 330), (350, 390), (300, 420)]],
        legHF=[[(290, 430), (260, 520), (240, 580), (235, 640), (235, 720)]], legHN=[[(350, 470), (380, 520), (340, 570), (390, 600), (430, 630), (445, 690)]],
        legFN=[[(690, 520), (665, 590), (650, 650), (640, 720), (640, 760)]], legFF=[[(740, 500), (780, 560), (810, 610), (830, 660), (860, 720), (870, 760)]],
        bootHF=[[(240, 780)]], bootHN=[[(445, 715)]], bootFN=[[(650, 790)]], bootFF=[[(870, 780)]])),
      "f6": dict(Hpx=187, strokes=dict(
        head=[[(520, 330), (520, 420), (525, 480)]], neck=[[(455, 330), (450, 400), (590, 400), (580, 330)]],
        fore=[[(420, 520), (470, 600), (570, 600), (630, 520), (520, 650)]], barrel=[[(365, 500), (360, 580)]], hind=[[(335, 620), (335, 670)]],
        legHN=[[(355, 720), (362, 800), (350, 900), (340, 990)]], legHF=[[(560, 740), (565, 800), (590, 935), (590, 1000)]],
        legFN=[[(430, 700), (440, 800), (460, 900), (470, 1000), (465, 1060)]], legFF=[[(575, 615), (600, 640), (555, 650), (590, 700), (610, 740), (600, 790)]],
        bootHN=[[(345, 1065)]], bootHF=[[(590, 1055)]], bootFN=[[(470, 1100)]], bootFF=[[(565, 880)]])),
    }
    INKL = 12
    out = {"sheet": SRC, "src": PREP, "srcScale": 4, "limbMax": 6.0, "views": {}}
    ORDER = ["tail", "mane", "legHF", "bootHF", "legFF", "bootFF", "hind", "barrel", "neck", "fore", "legHN", "bootHN", "legFN", "bootFN", "weed", "earF", "earN", "head"]
    ORDER_F = ["tail", "mane", "legHF", "bootHF", "hind", "barrel", "neck", "fore", "legHN", "bootHN", "legFN", "bootFN", "legFF", "bootFF", "weed", "earF", "earN", "head"]
    HP = json.load(open(HERE + "/kelpie-walk-hpx.json")) if os.path.exists(HERE + "/kelpie-walk-hpx.json") else {}
    for v, C in ST.items():
        x0, y0, x1, y1 = BOX[v]; s = min(1180 / (x1 - x0), 1180 / (y1 - y0))
        cv = lambda p: (p[0] * 4 / s, p[1] * 4 / s)
        seeds = {}
        for n, strokes in C["strokes"].items():
            pts = []
            for st in strokes:
                q = [cv(p) for p in st]
                for a, b in zip(q, q[1:] or [q[0]]):
                    k = max(1, int(np.hypot(b[0] - a[0], b[1] - a[1]) / 16))
                    pts += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(k)]
                pts.append(q[-1])
            seeds[n] = [[round(x), round(y)] for x, y in pts]
        im = cv2.imread(PREP)[y0 * 4:y1 * 4, x0 * 4:x1 * 4]
        lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
        bgc = cv2.cvtColor(np.uint8([[[0xe0, 0xed, 0xfa]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
        bg = np.linalg.norm(lab - bgc, axis=2) < 16; ink = (L < INKL) & ~bg
        n_, comp = cv2.connectedComponents((~ink & ~bg).astype(np.uint8), connectivity=4)
        hoofs = {n[4:]: np.mean(seeds[n], 0) for n in seeds if n.startswith("boot")}
        hindX = np.mean(seeds["hind"], 0)[0]
        regs = []
        for r in range(1, n_):
            m = comp == r; a = m.sum()
            if a < 400: continue
            col = im[m].mean(0)
            if not (col[2] - col[0] > 14 and col[1] - col[0] > 14): continue
            d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5); y_, x_ = np.unravel_index(d.argmax(), d.shape)
            ys, xs = np.nonzero(m); regs.append(dict(r=r, a=a, c=(xs.mean(), ys.mean()), p=(int(x_), int(y_))))
        tailR, maneR = [], []
        for g in regs:
            nh = min(hoofs, key=lambda k: np.hypot(*(np.array(g["c"]) - hoofs[k])))
            if np.hypot(*(np.array(g["c"]) - hoofs[nh])) < 190 and g["a"] < 30000: seeds.setdefault("weed" + nh, []).append(list(g["p"])); continue
            (tailR if g["c"][0] < hindX else maneR).append(g)
        for nm, R_, N in (("tail", tailR, 5), ("mane", maneR, 7)):
            # blade cores: the regions' fill without the blades' thin outlines (blackhat ridge), eroded until it falls into N cores (as kelpie-tail.py auto)
            rid = [g["r"] for g in R_]; bh = cv2.morphologyEx(L.astype(np.float32), cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
            fill0 = cv2.morphologyEx((np.isin(comp, rid) & (bh < 3)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); cores = []
            for E in range(5, 70, 2):
                fill = cv2.erode(fill0, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (E, E))); k_, cl, st, cen = cv2.connectedComponentsWithStats(fill, connectivity=4)
                cores = [i for i in range(1, k_) if st[i, 4] >= 200]
                if len(cores) >= N: break
            cores = sorted(sorted(cores, key=lambda i: -st[i, 4])[:N], key=lambda i: cen[i][1])
            for j, i in enumerate(cores):
                yy, xx = np.nonzero(cl == i); pts = {}
                for k in range(len(yy)): pts.setdefault((int(xx[k]) // 45, int(yy[k]) // 45), [int(xx[k]), int(yy[k])])
                seeds[f"{nm}{j + 1}"] = list(pts.values())
            print(v, nm, "E", E, "cores", len(cores), "of", len(R_), "regions")
        names = list(seeds); od = ORDER_F if v == "f6" else ORDER; rank = [n for o in od for n in sorted(names) if n.startswith(o)]
        out["views"][v] = {"box": [x0, y0, x1, y1], "seedScale": 4, "inkL": INKL, "Hpx": HP.get(v, C["Hpx"]), "cx": (x1 - x0) * 2 if v == "f6" else HP.get(v + "_cx", (x1 - x0) * 2), "freckles": False,
                           "lineGrow": 1, "seeds": seeds, "order": rank, "Kdef": 5, "K": {"legHF": 3, "legFF": 3, "bootFN": 3, "bootFF": 3, "bootHN": 3, "bootHF": 3},
                           "clipTop": 0}
    json.dump(out, open(os.path.join(HERE, "kelpie-walk-seeds.json"), "w"), indent=0)
    print("wrote kelpie-walk-seeds.json")
elif cmd == "joints":
    # the K1 joint measurer (kelpie-prep.py measure(): masses by distance-transform centre, neck base, poll, fetlocks, hips, knees, hocks) run on the walk traces.
    # Folded / lifted legs: the knee (carpus) or hock is read off the grid picture (KNEE below, grid px), snapped to the leg's thickest point within 0.3 H.
    src = open(HERE + "/kelpie-prep.py").read(); ns = {"__file__": HERE + "/kelpie-prep.py", "__name__": "kp"}; exec(src[:src.index("cmd = sys.argv[1]")], ns)
    FILE = {"front": "f6"}
    def ld(v):   # the front drawing shows no ears (forelock): the measurer wants an earN, give it the head's outline (earRoot = head centre; no ear part is drawn)
        T = json.load(gzip.open(f"{HERE}/kelpie-walk/{FILE.get(v, v)}.json.gz"))
        if "earN" not in T["parts"]: T["parts"]["earN"] = T["parts"]["head"]
        return T
    ns["load"] = ld
    SC_ = {"w1": 1180 / 425, "w2": 1180 / 415, "w3": 1180 / 418, "w4": 1180 / 414}
    KNEE = {("w1", "FF"): (888, 508), ("w2", "HN"): (228, 545), ("w3", "FF"): (878, 530), ("w4", "HN"): (322, 575)}
    ns["FOLD"] = {"w1": ["FF"], "w2": ["HN"], "w3": ["FF"], "w4": ["HN"]}
    out = {}
    for v in ["w1", "w2", "w3", "w4", "front"]:
        T = ns["load"](v); cfg = json.load(open(HERE + "/kelpie-walk-seeds.json"))["views"][FILE.get(v, v)]; Hp = T["Hpx"]; cx_, sole_ = T["origin"]
        ns["KNEEH"] = {(v, L): (((g[0] * 4 / SC_[v]) - cx_) / Hp, (sole_ - g[1] * 4 / SC_[v]) / Hp) for (vv, L), g in KNEE.items() if vv == v}
        ns["HOCKY"] = {}; ns["HIPY"] = {}
        J = ns["measure"](v); M, o = ns["masks"](T); SC = ns["SC"]; fixes = []
        if v != "front":
            for L in ["FN", "FF", "HN", "HF"]:
                top, kn, fe = [("sh" if L[0] == "F" else "hip") + L, ("knee" if L[0] == "F" else "hock") + L, "fet" + L]
                # pivot (hip / shoulder) outside the body's leg-top band: back to the band, centred on the leg's row there (the measurer picks the thick gaskin / shoulder flare)
                if not (3.2 <= J[top][1] <= 3.8) and not (v, L) in KNEE:
                    yy = min(max(J[top][1], 3.2), 3.8); r = np.nonzero(M["leg" + L][int(round((o[1] - yy) * SC))])[0]
                    if len(r): fixes.append((top, J[top][:])); J[top] = [round(o[0] + (r.min() + r.max()) / 2 / SC, 3), yy]
                # knee / hock not between hip and fetlock (t 0.3..0.8 along it, within 0.35 H of the chord): the leg is drawn straight there, take the chord's point at t 0.5
                a, b, k = np.array(J[top]), np.array(J[fe]), np.array(J[kn]); ch = b - a; t = float(np.dot(k - a, ch) / np.dot(ch, ch)); dv = float(np.linalg.norm(k - (a + ch * t)))
                if L[0] == "F" and (v, L) not in KNEE: fixes.append((kn, J[kn][:])); J[kn] = [round(float(x), 3) for x in a + ch * 0.48]   # K1's forearm : cannon is .48 : .52; the walk legs are straight here, the measured bulge wanders
                elif (v, L) not in KNEE and (not (0.25 <= t <= 0.85) or dv > (0.7 if L[0] == "H" else 0.35)): fixes.append((kn, J[kn][:])); J[kn] = [round(float(x), 3) for x in a + ch * 0.5]
        print(v, "fixed", [(n, p) for n, p in fixes])
        out[FILE.get(v, v)] = J
    json.dump(out, open(HERE + "/kelpie-walk-joints.json", "w"), indent=0); print("wrote kelpie-walk-joints.json")
