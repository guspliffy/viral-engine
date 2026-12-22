// La Sayona, slice 1: shots 1-18 (SA). Everything lives in tools/svg2d/lib/legend-say-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-say-scene-a.mjs";
export const shots = [1, "1b", 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
