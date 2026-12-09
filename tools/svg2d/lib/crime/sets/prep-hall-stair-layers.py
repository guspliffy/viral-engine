# hall-stair set layers (deterministic): cuts the Codex plate hall-stair (941x1672; stair rising to the upper right, brass-and-copper handrail on balusters, sconce, arched window)
# into depth layers.  python3 -I tools/svg2d/lib/crime/sets/prep-hall-stair-layers.py     (needs WORK/hall-stair/plate-2160x3840.png from prep-crime-sets.sh)
# writes assets/crime-sets/hall-stair/: wall (0.9: walls, arch, pilaster, sconce, window, wainscot) mid (1.0 = the ACTOR PLANE: stair treads and risers, floor) rail (1.06: handrail,
# knob, balusters and the newel post, IN FRONT of a climber) layers.json.   Behind every cut piece the layer keeps >= 30 frame px of filled colour.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import prep_common as P
from prep_common import poly, rect, union, sub, refine
P.open_set('hall-stair')
# ---- rail: copper handrail band (centre line (100,960) -> (941,488), 56 px tall) + knob + newel + 10 brass balusters (x, base y), all measured on the plate (plate px)
yc = lambda x: 760 - 0.54 * (x - 470)
RAIL_P = [(66, yc(66) - 30), (100, yc(100) - 28), (941, yc(941) - 26), (941, yc(941) + 27), (100, yc(100) + 25), (66, yc(66) + 28)]
BAL = [(206, 1198), (308, 1118), (407, 1054), (497, 988), (575, 930), (651, 875), (719, 826), (786, 780), (853, 733), (900, 690)]
rail_r = refine(poly(RAIL_P), pad=6)
bals = [refine(poly([(x - 12, yc(x) + 10), (x + 12, yc(x) + 10), (x + 12, b - 28), (x + 23, b - 20), (x + 23, b + 2), (x - 23, b + 2), (x - 23, b - 20), (x - 12, b - 28)]), pad=5) for x, b in BAL]
newel = refine(poly([(74, 930), (142, 928), (146, 985), (132, 1250), (146, 1286), (72, 1288), (84, 1250), (84, 985)]), pad=6)
RAIL = P.clean(union(rail_r, newel, *bals), 3, 5)
# ---- mid: the stair (tread left ends, measured) and the floor; the wall layer owns the rest
ENDS = [(0, 1385), (22, 1380), (55, 1292), (150, 1203), (248, 1127), (347, 1054), (440, 991), (522, 931), (601, 879), (674, 826), (742, 780), (810, 734), (872, 691), (930, 651), (941, 640)]
STEP_AREA = refine(poly(ENDS + [(941, 1672), (0, 1672)]), pad=4)
MID = sub(STEP_AREA, RAIL)
WALL = sub(P.full(), MID, RAIL)
specs = [('wall', 0.9, WALL, 70), ('mid', 1.0, MID, 40, 6), ('rail', 1.06, RAIL, 30, 10)]
if __name__ == '__main__':
    if '--masks' in sys.argv:
        sys.path.insert(0, '/tmp/claude-0/crime-work'); import ov; ov.overlay(P.img, dict(rail=RAIL, mid=MID), '/tmp/claude-0/crime-work/ov-stair.png', scale=0.4); sys.exit()
    stack = P.build_stack(specs)
    P.save_all(stack, specs)
    P.preview(stack, specs, '/tmp/claude-0/crime-work/pv-hall-stair.png')
    P.hole_test(stack, specs)
