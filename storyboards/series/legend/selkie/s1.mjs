// The Selkie's skin, slice 1: shots 1-16 (CA). Everything lives in tools/svg2d/lib/legend-sk-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-sk-scene-a.mjs";
export const shots = [1, 2, 3, 4, "5a", "5b", 6, 7, 8, "9a", "9b", 10, 11, "12a", "12b", "13a", "13b", "14a", "14b", 15, 16].map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
