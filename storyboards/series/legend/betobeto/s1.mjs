// After you: slice 1 (composer SA): shots 1-11, 13a-16, the street. The scenes live in LIB/legend-bt-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-bt-scene-a.mjs";
export const shots = A.shotIds.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
