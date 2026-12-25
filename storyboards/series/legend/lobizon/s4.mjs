// Count the brothers: slice 4 = the door (SHOT-SPEC part D). All of it in LIB/legend-lb-scene-d.mjs.
import * as D from "../../../../tools/svg2d/lib/legend-lb-scene-d.mjs";
export const shots = D.shotIds.map((shot) => ({ shot, draw: (t, x) => D.draw(shot, t, x) }));
