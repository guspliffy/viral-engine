# street set layers (deterministic): cuts the Codex plate street (941x1672: rainy dusk, warm-lit arched facade on the left, wet flagstone sidewalk, iron lamp mid-right, trees, a square in mist at the back right).
#   python3 -I tools/svg2d/lib/crime/sets/prep-street-layers.py     (needs WORK/street/plate-2160x3840.png from prep-crime-sets.sh)
# writes assets/crime-sets/street/: sky (0.8: sky, far square, far buildings, far lamps and trees) facade (0.92: the lit stone building) tree (0.93: the big tree at the right) lamp (0.97: street lamp
# with its lantern) ground (1.0 = the ACTOR PLANE: wet flagstones) branch (1.1: the near leaf branch top left, IN FRONT of everything) layers.json. >= 30 frame px of filled colour behind each cut piece.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import prep_common as P
from prep_common import poly, rect, union, sub, inter, refine
import numpy as np, cv2
P.open_set('street')
hh = P.hsv(); Hh, Ss, Vv = hh[:, :, 0].astype(int), hh[:, :, 1].astype(int), hh[:, :, 2].astype(int)
leaf = np.where((Hh >= 22) & (Hh <= 62) & (Ss > 48) & (Vv < 190), 255, 0).astype(np.uint8)          # olive / green leaves (sky is blue-grey, stone is orange)
# near branch top left
BRANCH_BOX = poly([(0, 0), (565, 0), (560, 60), (480, 105), (390, 145), (340, 195), (280, 262), (215, 300), (100, 312), (0, 306)])
branch = P.clean(P.inter(leaf, BRANCH_BOX), 3, 9)
# the big tree at the right: canopy by colour, trunks by GrabCut
CANOPY_BOX = poly([(625, 105), (941, 105), (941, 650), (840, 640), (770, 560), (700, 440), (625, 380)])
canopy = P.clean(P.inter(leaf, CANOPY_BOX), 3, 9)
trunk = refine(poly([(872, 430), (925, 430), (941, 440), (941, 1002), (884, 1002), (890, 700)]), pad=6)
TREE = union(canopy, trunk)
# lamp
LAMP = refine(union(poly([(758, 495), (774, 455), (794, 436), (812, 436), (830, 456), (840, 492), (836, 542), (820, 558), (780, 558), (762, 542)]), rect(794, 420, 812, 440), rect(790, 556, 814, 930),
                    poly([(796, 928), (770, 944), (762, 972), (766, 988), (840, 988), (844, 972), (832, 944), (810, 928)])), pad=5)
GROUND = sub(poly([(0, 1087), (100, 1052), (330, 987), (548, 892), (560, 888), (941, 868), (941, 1672), (0, 1672)]), LAMP, TREE, branch)
GROUND = sub(GROUND, branch)
# facade: the warm stone building left of x ~ 556 above its base line, minus branch; sky colour (blue > red) is not facade
bluish = np.where(P.img[:, :, 0].astype(int) > P.img[:, :, 2].astype(int) + 3, 255, 0).astype(np.uint8)
FAC_P = poly([(0, 0), (225, 0), (262, 58), (380, 155), (520, 390), (560, 520), (556, 888), (548, 892), (330, 987), (100, 1052), (0, 1087)])
FACADE = sub(P.clean(sub(FAC_P, bluish), 5, 11), branch, GROUND, LAMP, TREE)
SKY = sub(P.full(), FACADE, GROUND, branch, TREE, LAMP)
specs = [('sky', 0.8, SKY, 80), ('facade', 0.92, FACADE, 60, 6), ('tree', 0.93, TREE, 40, 6), ('lamp', 0.97, LAMP, 30, 6), ('ground', 1.0, GROUND, 40), ('branch', 1.1, branch, 30, 6)]
if __name__ == '__main__':
    stack = P.build_stack(specs)
    P.save_all(stack, specs)
    P.preview(stack, specs, '/tmp/claude-0/crime-work/pv-street.png', size=(270, 480))
    P.hole_test(stack, specs)
