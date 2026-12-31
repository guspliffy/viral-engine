// The Selkie's skin, slice 2: shots 17-30 (CB). Everything lives in tools/svg2d/lib/legend-sk-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-sk-scene-b.mjs";
export const shots = ["17a", "17b", "18a", "18b", 19, 20, "21a", "21b", 22, 23, 24, 25, "25b", "26a", 27, 28, 29, 30].map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
