// Tailypo, slice 1: shots 1-8 (composer SA). The pictures: tools/svg2d/lib/legend-tp-scene-a.mjs
import * as A from "../../../../tools/svg2d/lib/legend-tp-scene-a.mjs";
export const shots = A.shotIds.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
