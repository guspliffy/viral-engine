// White foam, red foam: shots 13-21, 27-29c, the farm (composer SB). The scenes live in tools/svg2d/lib/legend-eg-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-eg-scene-b.mjs";
export const shots = B.IDS.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
