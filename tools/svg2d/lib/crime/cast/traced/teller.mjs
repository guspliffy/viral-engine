// The Teller (crime), traced from her model sheet (ref-C-teller-sheet.png, x4 upscale) and rigged with the shared traced-actor system
// (lib/folklore/cast/actor.mjs makeActor + rig.mjs: the same as folklore's Papa). Every part is the sheet's own drawing
// (trace/trace_crime.py -> trace/teller-body/<view>.json.gz, seeds trace/teller-body-seeds.json): her look is the sheet's, exactly.
//   drawTeller({ view, x, y, H, pose, flip, id, expr, look }) -> SVG group string
//     view  "tq" (3/4 to screen-right, the acting view; "full" = tq) | "front" | "profile" | "back"  (turnaround; y = floor, x = between her shoes)
//           "walk" | "sit" | "gesture"  (the sheet's action keys; sit keeps the sheet's chair (part chair); gesture = one arm hanging, the other open, palm up)
//           "stair" | "kneel" | "umbrella" | "desk" | "carry" | "take"  (Codex action panels, teller-actions-1/2.png: stair climb, far hand on the rail; kneel low, one hand on the knee,
//           the other takes an ENVELOPE from a shelf; umbrella walk, far hand on the UMBRELLA's handle; desk rest, seated, far hand flat on the desk; two-hand carry of a document BOX;
//           envelope take, standing in profile, near arm out, the ENVELOPE in her hand, drawn facing RIGHT: use flip -1 to face the Talker's give)
//           "umbrella1".."umbrella4"  (Codex teller-umbrella-walk.png: the walk under an open umbrella: contact, down, passing, up, facing right; use umbrellaWalkPose(t) below; the umbrella = part "umbrella",
//           the far hand (handF) grips its handle, the near arm swings; anchors grip / shaft / canopyRim in keyAnchors(view).anchors)
//           "walk1".."walk4"  (Codex teller-walk.png: contact, down, passing, up, profile facing right; walkPose(t) picks the drawing)
//           Set pieces (stair, rail, balusters, shelf, desk, chair, the stranger's hand) are NOT drawn (the scene draws them): keyAnchors(view).anchors = where they meet her, in H from her
//           origin (x = the key's centre line, y = her lowest sole): stair rail / grip / treadN (floor under the rear shoe) / treadF (step under the front shoe) / step2 / step3 / balusters;
//           kneel shelfBoard / shelfPost / floor / grip / folderEnd; umbrella grip / shaft / canopyRim; desk deskTop / handRest / seatTop / chairBack / floor; carry gripN / gripF / boxTop / boxBottom;
//           take grip / freeEnd (the envelope's far end: the Talker's give.freeEnd lines up with it) / envelope. keyAnchors(view).joints = every joint in H.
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
//   walkPose(t, { step, plant }) -> { view, at, phase } for the 4-key walk (t = steps walked, same call as lean / compact / Talker): pose { ...walkPose(t), ground: true }, view "walk1";
//   WALK = { stride, cycle } in H; armSwing(t) = the arms' counter-swing to spread into the pose; walkKeyPose(t) = the old single sheet walk key ("walk").
// Parts: legN/legF (trousers), bootN/bootF (flat shoes with the bare ankle; trace_vt and actor.mjs call the shoe part "boot"), vest, band (waist band), sleeveN/F (blouse
// sleeve with the cuff), handN/F, collar (blouse), neck, hair, ear (earN/earF front), earring (earringN/F front), face. Hips pivot at the waist. Limbs are logged for armcheck / legcheck.
import { actingActor } from "./face-fx.mjs";   // makeActor (folklore actor.mjs) + this cast's blink / speaking mouth / neck under-fill (face-fx.mjs)
import { keyInfo, makeWalk } from "./lean.mjs";
import { RIG, EXPR } from "./teller-rig.mjs";
import { RIG as STAIR_RIG, stairPose, STAIR } from "./teller-stair-rig.mjs";   // stair1..stair4 climb cycle (teller-stair-rig.mjs)
Object.assign(RIG, STAIR_RIG);
export { stairPose, STAIR };
export { EXPR, keyInfo };
export const drawTeller = actingActor({ dir: new URL("../trace/teller-body/", import.meta.url), RIG, EXPR, name: "teller", who: "teller" });
export const keyAnchors = (view) => keyInfo(drawTeller, view);
const syc = (t) => Math.sin(2 * Math.PI * t);
// 4-key walk = limited animation from the panel's drawings walk1..walk4 (contact, down, passing, up; profile facing right): one drawing per phase (pose.view), `at` keeps the planted
// shoe still while a drawing is held (heel on contact / down / passing, toe on the up key); the scene moves x by step * t * H px (step = walkPose.step, the drawings' own stride).
export const walkPose = makeWalk(drawTeller, { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" });
export const WALK = { stride: walkPose.step, cycle: 2 * walkPose.step };
// the near arm swings back (drawings) and the far arm forward; over the second step the arms swap (full at phase 5 of 8, as Papa's). t = steps walked
const SWING = [0, 0, 0, 0.2, 0.6, 1, 0.8, 0.4];
// (scaled 0.65, and 0.3 on the passing drawing where both arms hang side by side: the traced sleeves open holes at full Papa amplitude)
export function armSwing(t, amp = 1) { const u = SWING[Math.floor((((t / 2) % 1) + 1) % 1 * 8 + 1e-6) % 8] * amp * (walkPose(t).view === "walk3" ? 0.3 : 0.65); return { armN: 26 * u, foreN: 4 * u, armF: -22 * u, foreF: -4 * u }; }
export function walkKeyPose(t, extra = {}) { return { ground: true, torso: 0.8 * syc(2 * t), ...extra }; }
// ---- Codex cycle keys (round 2): the same 4-drawing limited animation as walkPose, for the box carry / the umbrella walk ----
// {carry,umbrella}WalkPose(t, { step, plant }) -> { view, at, phase }: exactly walkPose's call; t = steps walked (1 = the 4 drawings once); pose { ...pose, ground: true }, view "umbrella1" (any); the scene moves x by
// step * t * H px; plant (default) keeps the planted shoe still while its drawing is held (heel on contact / down / passing, toe on the up key). Held props are parts of the drawings (the umbrella; the near arm swings: armSwing's armN / foreN, scaled by the caller, is fine): leave the arms at 0.
function makeCycle(actor, V, plant) {
  const X = (v, j) => keyInfo(actor, v).joints[j][0];
  const toe3 = plant[V[2]].replace("heel", "toe"), len = X(V[2], toe3) - X(V[2], plant[V[2]]);
  const r = Object.fromEntries(V.map((v) => [v, X(v, plant[v]) - (plant[v].startsWith("toe") ? len : 0)]));
  const S0 = Math.round((r[V[0]] - r[V[3]]) * 1000) / 1000, s = V.map((v) => (r[V[0]] - r[v]) / S0);
  const cut = [(s[0] + s[1]) / 2, (s[1] + s[2]) / 2, (s[2] + 1) / 2];
  const fn = (t, { step = S0, plant: pl = true } = {}) => {
    const n = Math.floor(t), f = t - n, view = V[f < cut[0] ? 0 : f < cut[1] ? 1 : f < cut[2] ? 2 : 3];
    return { view, at: [pl ? Math.round((r[V[0]] - r[view] - step * f) * 1000) / 1000 : 0, 0], phase: f };
  };
  return Object.assign(fn, { step: S0, planted: r, cuts: cut });
}
export const umbrellaWalkPose = makeCycle(drawTeller, ["umbrella1", "umbrella2", "umbrella3", "umbrella4"], { umbrella1: "heelF", umbrella2: "heelF", umbrella3: "heelN", umbrella4: "toeN" });
export const UMBRELLA = { stride: umbrellaWalkPose.step, cycle: 2 * umbrellaWalkPose.step };
