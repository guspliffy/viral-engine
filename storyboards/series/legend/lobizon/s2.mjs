// Slice 2: the barn inside (SB). Pictures: tools/svg2d/lib/legend-lb-scene-b.mjs
import * as B from "../../../../tools/svg2d/lib/legend-lb-scene-b.mjs";
export const shots = B.shotIds.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
