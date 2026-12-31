// White foam, red foam: shots 1-9c, 12a, 12b, 25b, 26 (composer SA). The scenes live in tools/svg2d/lib/legend-eg-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-eg-scene-a.mjs";
export const shots = ["1", "2", "3", "4", "5", "6", "7", "8", "9a", "9b", "9c", "12a", "12b", "25b", "26"].map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
