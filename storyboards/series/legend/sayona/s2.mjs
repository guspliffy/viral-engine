// slice s2: shots 19-34 (composer SB): the pictures and the acting live in tools/svg2d/lib/legend-say-scene-b.mjs
import * as B from "../../../../tools/svg2d/lib/legend-say-scene-b.mjs";
export const shots = B.SHOTS.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
