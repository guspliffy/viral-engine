// Was it like this?: slice 1 = part A (water + lane), composer SA. Everything is in LIB/legend-nb-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-nb-scene-a.mjs";
export const shots = ["1", "2", "3a", "3b", "4a", "4b", "5a", "5b", "25", "29a", "29b", "30a"].map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
