// Slice 2 of the Tailypo board: shots 9a-18b (SB). Everything lives in tools/svg2d/lib/legend-tp-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-tp-scene-b.mjs";
export const shots = B.shotIds.map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
