// The ladle: shots 11-23 (composer SB). Scenes: tools/svg2d/lib/legend-fy-scene-b.mjs
import * as B from "../../../../tools/svg2d/lib/legend-fy-scene-b.mjs";
export const shots = B.IDS.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
