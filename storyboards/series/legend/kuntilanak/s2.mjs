// slice s2: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 4, draw: (t, x) => SM.draw(4, t, x) },
  { shot: 5, draw: (t, x) => SM.draw(5, t, x) },
  { shot: 6, draw: (t, x) => SM.draw(6, t, x) },
  { shot: 7, draw: (t, x) => SM.draw(7, t, x) },
];
