// The rake or the broom (Pesta): slice 3, shots 25-33 (SC). The pictures and their acting: tools/svg2d/lib/legend-pe-scene-c.mjs.
import * as C from "../../../../tools/svg2d/lib/legend-pe-scene-c.mjs";
export const shots = ["25", "26", "27", "28", "29", "30", "31", "32", "33"].map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
export const hits = (x) => C.hits(x);      // { name: board seconds }
