# hall-desk set layers (deterministic): cuts the Codex plate hall-desk (941x1672: honey-wood desk in side view at the middle right, empty slat-back chair at its left end, sage wainscot, map, window).
#   python3 -I tools/svg2d/lib/crime/sets/prep-hall-desk-layers.py     (needs WORK/hall-desk/plate-2160x3840.png from prep-crime-sets.sh)
# writes assets/crime-sets/hall-desk/: wall (0.9: back wall, wainscot, window, map) mid (1.0 = the ACTOR PLANE: floor, chair, the desk top surface the far hand rests on)
# desk (1.0, drawn AFTER the seated actor: the desk body below its top edge, so the knees go under it) layers.json. Behind every cut piece the layer keeps >= 30 frame px of filled colour.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import prep_common as P
from prep_common import poly, rect, union, sub, inter, refine
import cv2, numpy as np
P.open_set('hall-desk')
hh = P.hsv()
wood = np.where(((hh[:, :, 1] > 112) | (hh[:, :, 2] < 105)) & (hh[:, :, 0] < 26), 255, 0).astype(np.uint8)       # saturated warm wood + its dark outline (not the sage wall, not the pale floor)
FLOOR_Y = 1003                                                       # plate row where the wainscot meets the floor (left of the chair); the floor tiles start here
CHAIR_BOX = poly([(95, 672), (232, 672), (236, 900), (385, 905), (390, 1170), (100, 1170)])
chair = P.clean(inter(wood, CHAIR_BOX), 3, 9)
DESK_BOX = poly([(336, 750), (856, 750), (856, 1180), (372, 1180), (372, 940), (336, 940)])
desk_all = union(P.clean(inter(wood, DESK_BOX), 3, 9), poly([(378, 800), (418, 803), (418, 1172), (381, 1132)]))
desk_top = inter(desk_all, rect(0, 0, 941, 802)); desk_body = sub(desk_all, desk_top)
FLOOR = sub(poly([(0, FLOOR_Y), (941, FLOOR_Y), (941, 1672), (0, 1672)]), chair, desk_all)
MID = union(FLOOR, chair, desk_top)
WALL = sub(P.full(), MID, desk_body)
DESK = desk_body
specs = [('wall', 0.9, WALL, 70), ('mid', 1.0, MID, 40, 5), ('desk', 1.0, DESK, 30, 6)]
if __name__ == '__main__':
    stack = P.build_stack(specs)
    P.save_all(stack, specs)
    P.preview(stack, specs, '/tmp/claude-0/crime-work/pv-hall-desk.png')
    P.hole_test(stack, specs)
