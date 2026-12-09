# hall-aisle set layers (deterministic): cuts the Codex plate hall-aisle (941x1672: low camera 1.0 m, tall grey-green metal shelving on the right 35 %, its knee-high board with folders close to the camera,
# small side table with a green-shade lamp and a file box at the back left, sage wainscot, arched window).   python3 -I tools/svg2d/lib/crime/sets/prep-hall-aisle-layers.py
# writes assets/crime-sets/hall-aisle/: wall (0.9: back wall, window, wainscot, the side table and its lamp) mid (1.0 = the ACTOR PLANE: floor, the shelving with its boards and boxes)
# post (1.08: the near front upright of the shelving, IN FRONT of a kneeling actor) layers.json.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import prep_common as P
from prep_common import poly, rect, union, sub, inter, refine
P.open_set('hall-aisle')
SHELF = refine(poly([(556, 0), (941, 0), (941, 1672), (862, 1672), (700, 1482), (586, 1338), (556, 1338)]), pad=5)
POST = refine(poly([(554, 0), (600, 0), (600, 1330), (588, 1342), (554, 1342)]), pad=4)
FLOOR = sub(poly([(0, 1054), (560, 1054), (560, 1338), (586, 1340), (700, 1484), (862, 1672), (0, 1672)]), SHELF, POST)
MID = union(FLOOR, sub(SHELF, POST))
WALL = sub(P.full(), MID, POST)
specs = [('wall', 0.9, WALL, 70), ('mid', 1.0, MID, 40, 5), ('post', 1.08, POST, 30, 6)]
if __name__ == '__main__':
    stack = P.build_stack(specs)
    P.save_all(stack, specs)
    P.preview(stack, specs, '/tmp/claude-0/crime-work/pv-hall-aisle.png', size=(405, 720))
    P.hole_test(stack, specs)
