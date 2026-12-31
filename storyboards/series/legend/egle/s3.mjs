// White foam, red foam: shots 10, 11, 22-25a, 30-34 (composer SC). The scenes live in tools/svg2d/lib/legend-eg-scene-c.mjs.
import * as C from "../../../../tools/svg2d/lib/legend-eg-scene-c.mjs";
export const shots = C.SHOTS.map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
