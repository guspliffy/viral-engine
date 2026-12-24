// Count the brothers, slice 1 (SA): the farm outside. All in LIB/legend-lb-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-lb-scene-a.mjs";
export const shots = A.shotIds.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
