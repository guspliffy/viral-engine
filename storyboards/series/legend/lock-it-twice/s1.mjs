// Lock it twice, slice 1 (SA): outside the barn, shots 1-4c and 7-12. Everything is in legend-l2-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-l2-scene-a.mjs";
export const shots = A.shotIds.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
