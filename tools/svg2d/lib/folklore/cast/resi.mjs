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
// braids and cape sway twice per cycle; ground keeps the lower boot on the floor (the body bobs by itself)
const cyc = (t) => Math.cos(2 * Math.PI * t), syc = (t) => Math.sin(2 * Math.PI * t);
export function walkPose(t, extra = {}) {
  const aN = -27 * cyc(t), aF = 25 * cyc(t), liftN = Math.max(0, syc(t)), liftF = Math.max(0, -syc(t));
  return { ground: true, thighN: aN + 27 + 18 * liftN, shinN: -40 * liftN, footN: 10 * liftN, thighF: aF - 25 + 18 * liftF, shinF: -40 * liftF, footF: 10 * liftF,
    armN: 14 * (1 - cyc(t)), foreN: 4 * (1 - cyc(t)), armF: -15 * (1 - cyc(t)), foreF: -10 * (1 - cyc(t)),
    braidN: -6 * syc(2 * t), braidF: -5 * syc(2 * t), capeN: -4 * syc(2 * t), capeF: -3 * syc(2 * t), torso: 1.5 * syc(2 * t), ...extra };
}
export const WALK = { stride: 1.75, cycle: 2 * 1.75 };   // feet 1.75 H apart in the key; one cycle moves her 3.5 H
