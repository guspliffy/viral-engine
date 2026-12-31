// slice s7: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 21, draw: (t, x) => SR.shot(21, t, x) },
  { shot: 22, draw: (t, x) => SR.shot(22, t, x) },
  { shot: 23, draw: (t, x) => SR.shot(23, t, x) },
  { shot: 24, draw: (t, x) => SR.shot(24, t, x) },
];
