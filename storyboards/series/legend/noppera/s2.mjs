// Was it like this?: slice 2, the stall (shots 6a-14). Composer SB. Everything is in LIB/legend-np-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-np-scene-b.mjs";
export const shots = ["6a", "6b", "7", "8a", "8b", "9", "10", "11", "12a", "12b", "13", "14"].map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
