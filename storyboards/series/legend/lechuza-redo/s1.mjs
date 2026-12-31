// La Lechuza, slice 1 (SA): shots 1-7b, 20, 21a, 22a. All of it lives in tools/svg2d/lib/legend-lz-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-lz-scene-a.mjs";
export const shots = A.shotIds.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
