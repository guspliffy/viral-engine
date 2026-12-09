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
//   walkPose(t) -> pose for phase t (0..1): picks one of the four drawn walk poses (pose.view walkA..walkD, trace/papa-walk-seeds.json) and swings the arms; use view "walk"
// Parts: legN/legF (trousers), bootN/bootF, coat (cardigan, hem follows the thighs), sleeveN/F, handN/F (gloved), collar (cream shirt),
// neck, hair, ear, face (skin), beard (beard + mustache, over the face). Limbs are logged for the limb gate (armcheck, legcheck).
import { makeActor } from "./actor.mjs";
import { RIG, EXPR } from "./papa-rig.mjs";
export { EXPR };
export const drawPapa = makeActor({ dir: new URL("./trace/papa/", import.meta.url), RIG, EXPR, name: "papa" });
// walk cycle = limited animation from the four drawn poses of trace/papa-walk-seeds.json (papa-walk-panel.png): contact, down, passing, up.
// 8 phases = the four drawings twice (the second step shows the drawings again with the legs swapped, they are drawn alike); legs, coat and head are
// the drawings. The arms are rigged and counter-swing over the whole cycle: the drawings show the near (screen-left) arm back and the far arm forward,
// at t = 0.5 the near arm has swung forward and the far arm back. pose.view picks the drawing (generic hook in actor.mjs); ground keeps the planted boot
// on the floor, and the drawings' own height gives the body bob.
const cyc = (t) => Math.cos(2 * Math.PI * t);
const DRAW = ["walkA", "walkB", "walkC", "walkD"];
export function walkPose(t, extra = {}) {
  const ph = ((Math.floor((((t % 1) + 1) % 1) * 8 + 1e-6)) % 8), u = (1 - cyc(t)) / 2;
  return { view: DRAW[ph % 4], ground: true, armN: 52 * u, foreN: 8 * u, armF: -45 * u, foreF: -8 * u, ...extra };
}
export const WALK = { stride: 1.9, cycle: 3.8 };   // each phase moves him about 0.48 H (the planted boot goes back that much between drawings)
