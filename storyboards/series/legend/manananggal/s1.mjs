// Manananggal slice 1: shots 1-17 (composer SA). The pictures: tools/svg2d/lib/legend-mnn-scene-a.mjs
import * as A from "../../../../tools/svg2d/lib/legend-mnn-scene-a.mjs";
export const shots = A.SHOTS.map((shot) => ({ shot, draw: (t, x) => A.draw(shot, t, x) }));
