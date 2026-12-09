// Papa, traced from his model sheet (/mnt/project-files/base-folklore/sheets/papa-sheet.png) and rigged.
// Every part is the sheet's own drawing (trace/trace_vt.py -> trace/papa/<view>.json.gz): his look is the sheet's, exactly.
//   drawPapa({ view, x, y, H, pose, flip, id, expr }) -> SVG group string
//     view  "tq" (3/4 to screen-right, the acting view; "full" = tq) | "front" | "profile" | "back"  (turnaround; y = floor, x = between his boots)
//           "walk" | "kneel" | "box"  (the sheet's action keys; kneel = one knee down, hand on the other knee; box brings the wooden box he carries)
//           "close" (head + shoulders, y = the beard's tip; "head" = the smile close-up)
//     H     head height px (crown to the beard's tip in the 3/4 view; same scale as Mama's H: draw both at the same H and the sheets'
//           relative sizes hold). Full figure ~5.1 H tall.
//     pose  { bone: deg } relative to the drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN,
//           thighF shinF footF, armN foreN handN, armF foreF handF (N = near / screen-left limb, F = far / screen-right);
//           thighNS etc. = foreshorten 0..1; at: [dx, dy] H; ground: true = lowest boot point on y; over: [parts] drawn over the
//           body (raised arms); blink 0..1; mouth 0..1 (talk: opens under the mustache, over the beard)
//     expr  close-up only: "smile" | "content" (eyes closed) | "worried" | "surprised" (the sheet's four heads, in the sheet's order)
//     flip  -1 mirrors (faces screen-left)
//   walkPose(t) -> pose for the walk key at cycle phase t (0..1, t = 0 is the sheet drawing); WALK.stride = H per half cycle
// Parts: legN/legF (trousers), bootN/bootF, coat (cardigan, hem follows the thighs), sleeveN/F, handN/F (gloved), collar (cream shirt),
// neck, hair, ear, face (skin), beard (beard + mustache, over the face). Limbs are logged for the limb gate (armcheck, legcheck).
import { makeActor } from "./actor.mjs";
import { RIG, EXPR } from "./papa-rig.mjs";
export { EXPR };
export const drawPapa = makeActor({ dir: new URL("./trace/papa/", import.meta.url), RIG, EXPR, name: "papa" });
// walk cycle on the sheet's walk key: legs swap (near leg 26 deg back, far leg 21 deg forward in the key), the passing leg lifts about
// one boot height with the knee bent, arms swing against the legs; ground keeps the lower boot on the floor (the body bobs by itself)
const cyc = (t) => Math.cos(2 * Math.PI * t), syc = (t) => Math.sin(2 * Math.PI * t);
export function walkPose(t, extra = {}) {
  // key: near (N) thigh 26 deg back + toe-off foot (-20 deg), far (F) thigh 21 deg forward + heel strike (+31 deg); at t = 0.5 they swap,
  // so the legs and boots mirror (equal strides). The foot follows its own absolute angle (key -20 / +31): foot = target - thigh - shin.
  const u = (1 - cyc(t)) / 2, lN = Math.max(0, syc(t)), lF = Math.max(0, -syc(t));
  const thN = 47 * u + 30 * lN, shN = -60 * lN, thF = -47 * u + 30 * lF, shF = -60 * lF;
  const aN = 45 * u * (1 - 0.7 * lN), aF = -65 * u;   // rotation of the foot in the world, relative to the key
  return { ground: true, thighN: thN, shinN: shN, footN: aN - thN - shN, thighF: thF, shinF: shF, footF: aF - thF - shF,
    armN: 68 * u, foreN: 14 * u, armF: -88 * u, foreF: -8 * u, torso: 1.5 * syc(2 * t), ...extra };
}
export const WALK = { stride: 2.0, cycle: 4.0 };   // feet 2.0 H apart in the key; one cycle moves him 4 H (H of the walk key)
