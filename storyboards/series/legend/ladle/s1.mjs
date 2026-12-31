// Slice 1 of The ladle: shots 1-10c (composer SA). All pictures: tools/svg2d/lib/legend-fy-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-fy-scene-a.mjs";
export const shots = ["1", "2a", "2b", "3a", "3b", "4a", "4b", "5", "6", "7", "8", "9a", "9b", "10a", "10b", "10c"].map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
