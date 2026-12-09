// The Teller (crime), traced from her model sheet (ref-C-teller-sheet.png, x4 upscale) and rigged with the shared traced-actor system
// (lib/folklore/cast/actor.mjs makeActor + rig.mjs: the same as folklore's Papa). Every part is the sheet's own drawing
// (trace/trace_crime.py -> trace/teller-body/<view>.json.gz, seeds trace/teller-body-seeds.json): her look is the sheet's, exactly.
//   drawTeller({ view, x, y, H, pose, flip, id, expr, look }) -> SVG group string
//     view  "tq" (3/4 to screen-right, the acting view; "full" = tq) | "front" | "profile" | "back"  (turnaround; y = floor, x = between her shoes)
//           "walk" | "sit" | "gesture"  (the sheet's action keys; sit keeps the sheet's chair (part chair); gesture = one arm hanging, the other open, palm up)
//           "close" (head + shoulders, y = the chin; "head" = the neutral close-up)
//     H     head height px (crown to chin in the 3/4 view). Full figure ~6.65 H tall. The walk and gesture keys are drawn smaller in the sheet:
//           their H is their own head size (the figure is as tall as the turnaround's at the same H).
//     pose  { bone: deg } relative to the drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN,
//           thighF shinF footF, armN foreN handN, armF foreF handF (N = near / screen-left limb, F = far / screen-right; sit has pelvis torso neck head only);
//           thighNS etc. = foreshorten 0..1; at: [dx, dy] H; ground: true = lowest shoe point on y; over: [parts] drawn over the body;
//           blink 0..1; mouth 0..1 (talk)
//     expr  close-up only: "neutral" | "amused" | "concerned" | "speaking" (the sheet's four heads, in the sheet's order; speaking = the open mouth)
//     flip  -1 mirrors (faces screen-left)
//     look  { colors: { vest|sleeve|collar|band|leg|skin: "#rrggbb" }, body: { w, h }, head: another actor } (actor.mjs)
//   walkPose(t) -> pose for the walk key at cycle phase t (0..1, t = 0 is the sheet drawing); WALK.stride = H per half cycle
// Parts: legN/legF (trousers), bootN/bootF (flat shoes with the bare ankle; trace_vt and actor.mjs call the shoe part "boot"), vest, band (waist band), sleeveN/F (blouse
// sleeve with the cuff), handN/F, collar (blouse), neck, hair, ear (earN/earF front), earring (earringN/F front), face. Hips pivot at the waist. Limbs are logged for armcheck / legcheck.
import { makeActor } from "../../../folklore/cast/actor.mjs";
import { RIG, EXPR } from "./teller-rig.mjs";
export { EXPR };
export const drawTeller = makeActor({ dir: new URL("../trace/teller-body/", import.meta.url), RIG, EXPR, name: "teller" });
const cyc = (t) => Math.cos(2 * Math.PI * t), syc = (t) => Math.sin(2 * Math.PI * t);
export function walkPose(t, extra = {}) {
  // key: back (N) leg -18 deg behind the vertical, front (F) leg 16 deg ahead with the heel down; at t = 0.5 they swap, so legs, shoes and arms mirror
  // (equal strides). The passing leg lifts with the knee bent; the foot follows its own absolute angle (foot = target - thigh - shin).
  const u = (1 - cyc(t)) / 2, lN = Math.max(0, syc(t)), lF = Math.max(0, -syc(t));
  const thN = 34 * u + 28 * lN, shN = -58 * lN, thF = -34 * u + 28 * lF, shF = -58 * lF;
  const aN = 31 * u * (1 - 0.7 * lN), aF = -31 * u;
  return { ground: true, thighN: thN, shinN: shN, footN: aN - thN - shN, thighF: thF, shinF: shF, footF: aF - thF - shF,
    armN: 42 * u, foreN: 8 * u, armF: -42 * u, foreF: -8 * u, torso: 1.2 * syc(2 * t), ...extra };
}
export const WALK = { stride: 2.0, cycle: 4.0 };
