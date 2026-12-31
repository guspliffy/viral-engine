// slice s3: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 8, draw: (t, x) => SR.shot(8, t, x) },
  { shot: 9, draw: (t, x) => SR.shot(9, t, x) },
  { shot: 10, draw: (t, x) => SR.shot(10, t, x) },
];
