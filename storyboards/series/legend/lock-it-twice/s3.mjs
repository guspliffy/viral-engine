// Lock it twice, slice 3 (SC): 18-24, the barn door and inside. All in LIB/legend-l2-scene-c.mjs.
import * as C from "../../../../tools/svg2d/lib/legend-l2-scene-c.mjs";
export const shots = C.shotIds.map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
