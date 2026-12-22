// slice s8: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 25, draw: (t, x) => SR.shot(25, t, x) },
  { shot: 26, draw: (t, x) => SR.shot(26, t, x) },
  { shot: 27, draw: (t, x) => SR.shot(27, t, x) },
];
