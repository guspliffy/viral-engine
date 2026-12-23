// Manananggal slice 2: shots 18-34 (SB). All drawing and motion: tools/svg2d/lib/legend-mnn-scene-b.mjs.
import * as B from "../../../../tools/svg2d/lib/legend-mnn-scene-b.mjs";
export const shots = Array.from({ length: 17 }, (_, i) => ({ shot: 18 + i, draw: (t, x) => B.draw(18 + i, t, x) }));
