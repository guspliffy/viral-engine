// Teke Teke, slice 1: shots 1-15 (composer SA). The scenes: tools/svg2d/lib/legend-tt-scene-a.mjs
import * as A from "../../../../tools/svg2d/lib/legend-tt-scene-a.mjs";
export const shots = Array.from({ length: 15 }, (_, i) => ({ shot: i + 1, draw: (t, x) => A.draw(i + 1, t, x) }));
