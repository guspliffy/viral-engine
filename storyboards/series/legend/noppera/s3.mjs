// Was it like this?, slice 3: 15-24, 26-28, 30b-32 (SC). The scenes live in tools/svg2d/lib/legend-np-scene-c.mjs.
import * as C from "../../../../tools/svg2d/lib/legend-np-scene-c.mjs";
export const shots = C.SHOTS.map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
