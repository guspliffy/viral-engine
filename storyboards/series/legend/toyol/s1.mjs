// One drop, one coin: slice 1 = SA's shots (LIB/legend-toy-scene-a.mjs).
import * as A from "../../../../tools/svg2d/lib/legend-toy-scene-a.mjs";
export const shots = A.shotIds.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
