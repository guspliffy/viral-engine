// La Lechuza, slice s3 = part C (composer SC): the shots of legend-lz-scene-c.mjs.
import * as C from "../../../../tools/svg2d/lib/legend-lz-scene-c.mjs";
export const shots = ["13", "14a", "14b", "15a", "15b", "15c", "16", "17", "18a", "18b", "19a", "19b", "19c", "21b", "22b", "23"].map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
