// slice s6: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 16, draw: (t, x) => SR.shot(16, t, x) },
  { shot: 17, draw: (t, x) => SR.shot(17, t, x) },
  { shot: 18, draw: (t, x) => SM.draw(18, t, x) },
  { shot: 19, draw: (t, x) => SR.shot(19, t, x) },
  { shot: 20, draw: (t, x) => SR.shot(20, t, x) },
];
