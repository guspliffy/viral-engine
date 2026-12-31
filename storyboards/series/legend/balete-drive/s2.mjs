// Only in the mirror, slice 2: shots 18-31 (composer SB). The scenes: tools/svg2d/lib/legend-bd-scene-b.mjs
import * as B from "../../../../tools/svg2d/lib/legend-bd-scene-b.mjs";
export const shots = ["18", "19", "20", "21", "22", "23a", "23b", "23c", "24", "25", "26", "27", "28", "29", "30", "31"].map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
