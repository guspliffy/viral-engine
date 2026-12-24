// The rake or the broom (Pesta), slice 2: shots 13-24 (with 18b). The film is in tools/svg2d/lib/legend-pe-scene-b.mjs (composer SB, 24 Dec 2026).
import * as B from "../../../../tools/svg2d/lib/legend-pe-scene-b.mjs";
export const shots = ["13", "14", "15", "16", "17", "18", "18b", "19", "20", "21", "22", "23", "24"].map((shot) => ({ shot, draw: (t, x) => B.draw(shot, t, x) }));
export const hits = B.hits;
