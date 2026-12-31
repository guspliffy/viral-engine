// Teke Teke, slice 2: shots 16-32 (composer SB). All drawing: tools/svg2d/lib/legend-tt-scene-b.mjs
import * as B from "../../../../tools/svg2d/lib/legend-tt-scene-b.mjs";
export const shots = B.HAVE.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
