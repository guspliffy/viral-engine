// slice s9: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 28, draw: (t, x) => SR.shot(28, t, x) },
  { shot: 29, draw: (t, x) => SM.draw(29, t, x) },
  { shot: 30, draw: (t, x) => SM.draw(30, t, x) },
];
