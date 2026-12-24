// One drop, one coin: slice of composer SC (shots 6, 15, 17a, 17b, 18a, 18b, 19-24, 28, 29). The pictures: tools/svg2d/lib/legend-toy-scene-c.mjs
import * as C from "../../../../tools/svg2d/lib/legend-toy-scene-c.mjs";
export const shots = C.shotIds.map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
