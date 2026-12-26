// What are you eating, Grandma?: THE YARD (shot 29). P1 (Opus 5.6), 26 Dec 2026.
// ============================== USAGE ==============================
//   import { yard } from "./legend-tg-yard.mjs";   TL.mood("yard") first.
//   yard({ t, cam 0..1 (the camera's push along the path), near 0 | 1 (29B) }) -> { back, mid, front, light, at }      order: back, mid, girl + sack + spill, front, light
//   at: { ground (y of the path under her feet), snag: [x, y] (scrap of thread), run(u) -> [x, y, k] (her head on the way towards us, u 0..1, k = crown to chin) }
import * as TL from "./legend-tg-look.mjs";
import * as PR from "./legend-tg-props.mjs";
const { M, E, mix } = TL, { fill, P, C, oval } = PR;
export function yard({ t = 0, cam = 0, near = 0 } = {}) {
  const back = fill("M-140 -140H1220V2060H-140Z", M.night) + fill(oval(820, 330, 105), E.moonL) + fill(C([[-140, 900], [200, 700], [560, 820], [900, 690], [1220, 860], [1220, 1300], [-140, 1300]]), mix(M.night, M.nightL, 0.4)) + fill(P([[-140, 1010], [1220, 1010], [1220, 2060], [-140, 2060]]), M.bamD);
  const mid = fill(C([[500, 1010], [560, 1010], [820, 1500], [1000, 2060], [40, 2060], [300, 1400]]), M.path) + fill(P([[165, 1500], [215, 1500], [212, 990], [170, 1030]]), M.bam);
  return { back, mid, front: "", light: "", at: { ground: 1560, snag: [205, 1080], run: (u) => [520, 860, 220] } };
}
