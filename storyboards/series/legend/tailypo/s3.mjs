// Tailypo, slice 3: shots 19a-29 (scene lib legend-tp-scene-c.mjs).
import * as C from "../../../../tools/svg2d/lib/legend-tp-scene-c.mjs";
export const shots = C.shotIds.map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
