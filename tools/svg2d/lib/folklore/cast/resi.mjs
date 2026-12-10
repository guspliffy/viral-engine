// Resi, traced from her model sheet (/mnt/project-files/base-folklore/sheets/resi-sheet.png) and rigged.
// Every part is the sheet's own drawing (trace/trace_vt.py -> trace/resi/<view>.json.gz): her look is the sheet's, exactly.
//   drawResi({ view, x, y, H, pose, flip, id, expr }) -> SVG group string
//     view  "tq" (3/4 to screen-right, the acting view) | "front" | "profile" | "back"  (turnaround; y = floor, x = between her feet)
//           "walk" | "sit" | "rope"  (the sheet's action keys; sit brings its stone steps)  |  "close" (head + shoulders; y = chin)
//     H     head height px (crown to chin). Full figure ~4.8 H tall.
//     pose  { bone: deg } relative to the drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN,
//           thighF shinF footF, armN foreN handN, armF foreF handF (N = near / screen-left limb), braidN braidF capeN capeF;
//           thighNS etc. = foreshorten 0..1; at: [dx, dy] H; ground: true = lowest boot point on y; over: [parts] drawn over the
//           cape (raised arms); blink 0..1; mouth 0..1 (talk)
//     expr  close-up only: "smile" | "soft" | "worried" | "surprised" (the sheet's four heads)
//     flip  -1 mirrors (faces screen-left)
//   walkPose(t) -> pose for the walk key at cycle phase t (0..1, t = 0 is the sheet drawing); WALK.stride = H per half cycle
// Limbs are logged for the limb gate (armcheck, legcheck) like every other rig.
import { makeActor } from "./actor.mjs";
import { RIG, EXPR } from "./resi-rig.mjs";
export { EXPR };
export const drawResi = makeActor({ dir: new URL("./trace/resi/", import.meta.url), RIG, EXPR, name: "resi" });
// walk cycle on the sheet's walk key: legs swap, the forward-swinging leg bends its knee, arms swing against the legs,
// braids and cape sway twice per cycle; the far arm passes behind the body on its back swing; ground keeps the lower boot on the floor (the body bobs by itself)
const cyc = (t) => Math.cos(2 * Math.PI * t), syc = (t) => Math.sin(2 * Math.PI * t);
export function walkPose(t, extra = {}) {
  // key: near leg 30 deg back, far leg 33 deg forward; at t = 0.5 they swap (near forward 40, far back 44): a full stride
  const u = (1 - cyc(t)) / 2, liftN = Math.max(0, syc(t)), liftF = Math.max(0, -syc(t));
  return { ground: true, thighN: 70 * u + 56 * liftN, shinN: -96 * liftN, footN: 4 * liftN, thighF: -77 * u + 56 * liftF, shinF: -96 * liftF, footF: 4 * liftF,
    armN: 46 * u, foreN: 14 * u, armF: -46 * u, foreF: -26 * u,
    braidN: -9 * syc(2 * t) + 5 * cyc(t), braidF: -7 * syc(2 * t) + 4 * cyc(t), capeN: -5 * syc(2 * t) + 2 * cyc(t), capeF: -4 * syc(2 * t) + 2 * cyc(t), hair: 0, torso: 1.5 * syc(2 * t), under: u > 0.6 ? ["handF", "sleeveF"] : [], ...extra };
}
export const WALK = { stride: 1.75, cycle: 2 * 1.75 };   // feet 1.75 H apart in the key; one cycle moves her 3.5 H
