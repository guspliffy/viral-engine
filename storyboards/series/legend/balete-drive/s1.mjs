// Only in the mirror, slice 1: shots 1-17c (composer SA). The scenes: tools/svg2d/lib/legend-bd-scene-a.mjs
import * as A from "../../../../tools/svg2d/lib/legend-bd-scene-a.mjs";
export const shots = ["1", "2", "3", "4a", "4b", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14a", "14b", "15a", "15b", "15c", "16", "17a", "17b", "17c"].map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
