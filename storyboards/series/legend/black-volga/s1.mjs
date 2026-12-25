// What time is it?: slice 1, the shots outside (composer SA). Scenes: tools/svg2d/lib/legend-bv-scene-a.mjs. hits(x) = board seconds of everything that sounds in these pictures (x = kitAt(any time)).
import * as A from "../../../../tools/svg2d/lib/legend-bv-scene-a.mjs";
export const shots = A.NAMES.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
export const hits = A.hits;
