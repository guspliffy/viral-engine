# hall-counter set layers (deterministic): cuts the Codex plate hall-counter (941x1672: long honey-wood counter with a sage panelled front across the frame, white globe pendant, green-shade lamp
# and tray on the counter, tall arched window behind).   python3 -I tools/svg2d/lib/crime/sets/prep-hall-counter-layers.py     (needs WORK/hall-counter/plate-2160x3840.png)
# writes assets/crime-sets/hall-counter/: wall (0.9: back wall, windows, back shelf, file cabinet) pendant (0.95: the globe lamp and its cord, in front of the window) floor (1.0 = the ACTOR PLANE)
# counter (1.0: counter top, sage front panels, lamp, tray; the .mjs draws it inside `mid`, or alone as `S.counter` so a clerk can stand BEHIND it) layers.json.
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import prep_common as P
from prep_common import poly, rect, union, sub, inter, refine
P.open_set('hall-counter')
circ = lambda cx, cy, r, n=48: [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
PEND = refine(union(rect(473, 0, 484, 202), poly([(414, 222), (425, 205), (445, 198), (512, 198), (535, 205), (543, 222), (540, 240), (515, 247), (440, 247), (418, 240)]), poly(circ(478, 268, 62))), pad=5)
LAMP = refine(union(poly([(42, 600), (46, 576), (70, 553), (113, 545), (158, 553), (184, 577), (188, 600)]), rect(106, 598, 121, 705), poly([(78, 706), (100, 698), (126, 698), (148, 706), (152, 722), (150, 740), (78, 740), (74, 722)])), pad=5)
TRAY = refine(poly([(176, 706), (192, 700), (326, 700), (329, 712), (326, 736), (312, 740), (190, 740), (176, 732)]), pad=4)
COUNTER = union(rect(0, 723, 941, 1111), LAMP, TRAY)
FLOOR = sub(rect(0, 1111, 941, 1672), COUNTER)
WALL = sub(P.full(), COUNTER, FLOOR, PEND)
specs = [('wall', 0.9, WALL, 70), ('pendant', 0.95, PEND, 30, 6), ('floor', 1.0, FLOOR, 40), ('counter', 1.0, COUNTER, 30, 5)]
if __name__ == '__main__':
    stack = P.build_stack(specs)
    P.save_all(stack, specs)
    P.preview(stack, specs, '/tmp/claude-0/crime-work/pv-hall-counter.png', size=(405, 720))
    P.hole_test(stack, specs)
