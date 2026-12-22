// slice s4: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 11, draw: (t, x) => SR.shot(11, t, x) },
  { shot: "11b", draw: (t, x) => SR.shot("11b", t, x) },
];
