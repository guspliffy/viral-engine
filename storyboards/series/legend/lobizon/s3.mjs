// Count the brothers: slice s3 = part C, the rooms (4a 4b 9a 9b 10a 10b 10c 12b 15b 21 22a 22c 28b). The film is in tools/svg2d/lib/legend-lb-scene-c.mjs.
import * as C from "../../../../tools/svg2d/lib/legend-lb-scene-c.mjs";
export const shots = C.shotIds.map((shot) => ({ shot, draw: (t, x) => C.draw(shot, t, x) }));
