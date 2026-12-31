// slice s5: wires the composers' pictures (legend-kun-scene-mat / -room) into the board. Polish = bend stateOf's numbers there.
import * as SM from "../../../../tools/svg2d/lib/legend-kun-scene-mat.mjs";
import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
export const shots = [
  { shot: 12, draw: (t, x) => SM.draw(12, t, x) },
  { shot: 13, draw: (t, x) => SM.draw(13, t, x) },
  { shot: 14, draw: (t, x) => SM.draw(14, t, x) },
  { shot: 15, draw: (t, x) => SM.draw(15, t, x) },
];
