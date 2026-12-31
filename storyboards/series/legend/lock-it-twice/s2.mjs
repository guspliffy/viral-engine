// Lock it twice, slice 2 (SB): the house and the yard, shots 5, 6a-6b2, 13a-17b. Everything is in legend-l2-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-l2-scene-b.mjs";
export const shots = B.shotIds.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
