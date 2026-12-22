// slice s1: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 1, draw: (t, x) => SM.draw(1, t, x) },
  { shot: 2, draw: (t, x) => SM.draw(2, t, x) },
  { shot: 3, draw: (t, x) => SM.draw(3, t, x) },
];
