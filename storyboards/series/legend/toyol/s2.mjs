// One drop, one coin: slice 2 (SB): people and days. All pictures: LIB/legend-toy-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-toy-scene-b.mjs";
export const shots = B.shotIds.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
