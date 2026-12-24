// The rake or the broom: slice 1, shots 1-12 (SA). The pictures: tools/svg2d/lib/legend-pe-scene-a.mjs. hits(x) = board times of everything that sounds in them.
import * as A from "../../../../tools/svg2d/lib/legend-pe-scene-a.mjs";
export const shots = A.SHOTS.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
export const hits = (x) => A.hits(x);
