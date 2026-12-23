// La Lechuza, new version, slice 2: shots 8-12c (composer SB). The scenes live in LIB/legend-lz-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-lz-scene-b.mjs";
export const shots = ["8", "9a", "9b", "10a", "10b", "10c", "10d", "11", "12a", "12b", "12c"].map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
