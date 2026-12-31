// After you, slice 2 (SB): shots 12a, 12b, 17-27, the house. The film is in LIB/legend-bt-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-bt-scene-b.mjs";
export const shots = B.ready.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
