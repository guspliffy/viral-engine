// After you, slice 3 (SC): shots 28-40b, the open snow, the door and the ending. The code: tools/svg2d/lib/legend-bt-scene-c.mjs
import * as C from "../../../../tools/svg2d/lib/legend-bt-scene-c.mjs";
export const shots = C.shotIds.map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
