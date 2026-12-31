// What time is it?: slice 2 = the shots inside (composer SB). All drawing: tools/svg2d/lib/legend-bv-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-bv-scene-b.mjs";
export const shots = B.SHOTS.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
export const hits = (x) => B.hits(x);
