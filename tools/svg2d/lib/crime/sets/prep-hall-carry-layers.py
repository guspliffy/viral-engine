# hall-carry set layers (deterministic): cuts the Codex plate hall-carry (941x1672: a long straight aisle between two rows of tall grey-green shelves full of file boxes, one-point perspective to a tall arched
# window at the far end, camera centred at 1.5 m).   python3 -I tools/svg2d/lib/crime/sets/prep-hall-carry-layers.py
# writes assets/crime-sets/hall-carry/: wall (0.9: the far end: back wall, wainscot, arched window) mid (1.0 = the ACTOR PLANE: floor and both shelf rows) postL / postR (1.08: the nearest uprights at the
# frame edges, IN FRONT of a walker) layers.json.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import prep_common as P
from prep_common import poly, rect, union, sub, inter, refine
P.open_set('hall-carry')
FAR = refine(poly([(300, 0), (645, 0), (645, 880), (300, 880)]), pad=4)          # the far wall seen between the two shelf rows
POSTL = refine(poly([(0, 0), (40, 0), (42, 1500), (44, 1560), (0, 1560)]), pad=4)
POSTR = refine(poly([(902, 0), (941, 0), (941, 1560), (902, 1560), (906, 1500)]), pad=4)
WALL = sub(FAR, POSTL, POSTR)
MID = sub(P.full(), WALL, POSTL, POSTR)
specs = [('wall', 0.9, WALL, 70), ('mid', 1.0, MID, 40, 5), ('postL', 1.08, POSTL, 30, 6), ('postR', 1.08, POSTR, 30, 6)]
if __name__ == '__main__':
    stack = P.build_stack(specs)
    P.save_all(stack, specs)
    P.preview(stack, specs, '/tmp/claude-0/crime-work/pv-hall-carry.png', size=(324, 576))
    P.hole_test(stack, specs)
