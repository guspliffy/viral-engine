// Mama, traced from her model sheet (/mnt/project-files/base-folklore/sheets/mama-sheet.png) and rigged.
// Every part is the sheet's own drawing (trace/trace_vt.py -> trace/mama/<view>.json.gz): her look is the sheet's, exactly.
//   drawMama({ view, x, y, H, pose, flip, id, expr }) -> SVG group string
//     view  "tq" (3/4 to screen-right, the acting view; "full" = tq) | "front" | "profile" | "back"  (turnaround; y = floor, x = between her boots)
//           "walk" | "sit" | "cup"  (the sheet's action keys; sit brings her stool, cup her cup and saucer)
//           "close" (head + shoulders, y = chin; "head" = the smile close-up)
//     H     head height px (crown to chin). Full figure ~5.55 H tall.
//     pose  { bone: deg } relative to the drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN,
//           thighF shinF footF, armN foreN handN, armF foreF handF (N = near / screen-left limb), sashT (the hanging sash end);
//           thighNS etc. = foreshorten 0..1; at: [dx, dy] H; ground: true = lowest boot point on y; over: [parts] drawn over the
//           body (raised arms); blink 0..1; mouth 0..1 (talk)
//     expr  close-up only: "smile" | "content" (eyes closed) | "worried" | "surprised" (the sheet's four heads)
//     flip  -1 mirrors (faces screen-left)
//   walkPose(t) -> pose for the walk key at cycle phase t (0..1, t = 0 is the sheet drawing); WALK.stride = H per half cycle
// Limbs are logged for the limb gate (armcheck, legcheck) like every other rig.
import { makeActor } from "./actor.mjs";
import { RIG, EXPR } from "./mama-rig.mjs";
export { EXPR };
// Jonny 9 Dec 20:35 Berlin: swap the parents' heights. Mama now ~5.08 H tall (sheet 5.54), Papa ~5.54 H.
const drawMamaRaw = makeActor({ dir: new URL("./trace/mama/", import.meta.url), RIG, EXPR, name: "mama" });
export const drawMama = Object.assign((o = {}) => drawMamaRaw({ ...o, H: o.H * (5.08 / 5.54) }), { dir: drawMamaRaw.dir, RIG: drawMamaRaw.RIG, EXPR: drawMamaRaw.EXPR });
// walk cycle on the sheet's walk key: legs swap, the forward-swinging leg bends its knee, arms swing against the legs,
// the sash end sways twice per cycle; ground keeps the lower boot on the floor (the body bobs by itself)
const cyc = (t) => Math.cos(2 * Math.PI * t), syc = (t) => Math.sin(2 * Math.PI * t);
export function walkPose(t, extra = {}) {
  const sw = 23 * (1 - cyc(t)), liftN = Math.max(0, syc(t)), liftF = Math.max(0, -syc(t));
  // arms swing through the vertical to the mirror of the key (the key's near arm is about 25 deg back, the far arm 27 forward)
  const u = (1 - cyc(t)) / 2;
  return { ground: true, thighN: sw + 40 * liftN, shinN: -88 * liftN, footN: 12 * liftN, thighF: -sw + 40 * liftF, shinF: -88 * liftF, footF: 12 * liftF,
    armN: 50 * u, foreN: 12 * u, armF: -62 * u, foreF: -16 * u, torso: 1.5 * syc(2 * t), sashT: 6 * syc(2 * t), ...extra };
}
export const WALK = { stride: 1.9, cycle: 3.8 };   // feet 1.9 H apart in the key; one cycle moves her 3.8 H
