# hall-wide set layers (deterministic): cuts the Codex plate hall-wide (941x1672: records hall from 2.2 m looking slightly down: stone stair with handrail at the left, long counter with two pendants in the middle,
# tall metal shelves and a desk with a lamp and chair at the right, three arched windows, warm stone floor, the lower 40 % open floor).   python3 -I tools/svg2d/lib/crime/sets/prep-hall-wide-layers.py
# writes assets/crime-sets/hall-wide/: wall (0.9: ceiling, back wall, three windows, wainscot, the back shelf, sconce) mid (1.0 = the ACTOR PLANE: floor, stair, counter, desk and chair, the shelving; the
# counter is ALSO written alone as `counter` so a clerk can stand behind it) rail (1.04: stair handrail, balusters and newel, IN FRONT of a climber) layers.json.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import prep_common as P
from prep_common import poly, rect, union, sub, inter, refine
import numpy as np, cv2
P.open_set('hall-wide')
hh = P.hsv()
brass = np.where((((hh[:, :, 1] > 100) & (hh[:, :, 0] < 25) & (hh[:, :, 2] > 60)) | ((hh[:, :, 2] < 95) & (hh[:, :, 0] < 28))), 255, 0).astype(np.uint8)
def thick(pts, w):
    m = np.zeros((P.H, P.W), np.uint8); cv2.polylines(m, [np.round(np.array(pts, float) * [P.SX, P.SY]).astype(np.int32)], False, 255, int(w * P.SX)); return m
RAILC = [(26, 713), (52, 662), (87, 600), (122, 531), (148, 470), (172, 405), (174, 388), (186, 386), (218, 408)]
BAL = [(33, 723, 888), (61, 690, 812), (87, 610, 733), (109, 558, 660), (126, 520, 628), (142, 485, 592), (157, 450, 538), (171, 418, 490), (183, 392, 461), (195, 392, 470), (207, 396, 473), (217, 402, 478)]
rail_m = inter(thick(RAILC, 26), P.dil(brass, 2))
bal_m = union(*[inter(thick([(x, t), (x, b)], 13), P.dil(brass, 2)) for x, t, b in BAL], *[inter(rect(x - 16, b - 14, x + 16, b + 4), P.dil(brass, 2)) for x, t, b in BAL])
RAIL = P.clean(union(rail_m, bal_m), 3, 7)
RAIL = P.dil(RAIL, 1)
STAIR = refine(poly([(0, 455), (92, 455), (224, 488), (226, 500), (215, 545), (163, 666), (118, 780), (75, 880), (88, 930), (115, 1005), (0, 1010)]), pad=5)
COUNTER = refine(poly([(158, 644), (700, 644), (706, 650), (706, 806), (158, 806)]), pad=4)
DESKCHAIR = refine(poly([(700, 588), (752, 586), (800, 648), (836, 690), (836, 808), (700, 808)]), pad=4)
SHELF = refine(poly([(772, 120), (941, 40), (941, 1010), (905, 985), (845, 856), (792, 742), (772, 650)]), pad=5)
FLOOR = sub(poly([(100, 806), (941, 806), (941, 1672), (0, 1672), (0, 1010), (115, 1005), (150, 900)]), COUNTER, DESKCHAIR, SHELF, STAIR)
MID = sub(union(FLOOR, COUNTER, DESKCHAIR, SHELF, STAIR), RAIL)
WALL = sub(P.full(), MID, RAIL)
specs = [('wall', 0.9, WALL, 70), ('mid', 1.0, MID, 40, 5), ('counter', 1.0, sub(COUNTER, RAIL), 30, 5), ('rail', 1.04, RAIL, 30, 8)]
if __name__ == '__main__':
    stack = P.build_stack(specs[:2] + specs[3:])
    # the counter alone (written with a hard alpha: it is drawn over a `mid` that already has the counter painted)
    cm = specs[2][2]; stack['counter'] = (P.img.copy(), P.feather(cm, 0.9))
    P.save_all(stack, specs)
    P.preview(stack, specs, '/tmp/claude-0/crime-work/pv-hall-wide.png', size=(324, 576))
    P.hole_test(stack, [specs[0], specs[1], specs[3]])
