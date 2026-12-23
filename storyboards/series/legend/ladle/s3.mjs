// The ladle: shots 24-35 (composer SC). The scenes live in tools/svg2d/lib/legend-fy-scene-c.mjs.
import * as C from "../../../../tools/svg2d/lib/legend-fy-scene-c.mjs";
export const shots = ["24", "25a", "25b", "25c", "26a", "26b", "26c", "27", "28a", "28b", "28c", "29", "30", "31a", "31b", "32", "33", "34", "35"].map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
