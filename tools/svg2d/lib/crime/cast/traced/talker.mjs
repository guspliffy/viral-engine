// The Talker (crime), traced from his model sheet (ref-C-talker-sheet.png, x4 upscale) and rigged with the shared traced-actor system
// (lib/folklore/cast/actor.mjs makeActor + rig.mjs: the same as folklore's Papa). Every part is the sheet's own drawing
// (trace/trace_crime.py -> trace/talker-body/<view>.json.gz, seeds trace/talker-body-seeds.json): his look is the sheet's, exactly.
//   drawTalker({ view, x, y, H, pose, flip, id, expr, look }) -> SVG group string
//     view  "tq" (3/4 to screen-right, the acting view; "full" = tq) | "front" | "profile" | "back"  (turnaround; y = floor, x = between his shoes)
//           "walk" | "sit" | "gesture"  (the sheet's action keys; sit keeps the sheet's chair and table (parts chair, table); gesture = one hand in
//           the pocket, the other open, palm up)
//           "kneel" | "desk" | "carry" | "give"  (Codex action panels, talker-actions.png: kneel low, one hand on the knee, the other holds out a FOLDER;
//           desk rest, seated, far hand flat on the desk top; two-hand carry of a document BOX, walking; envelope give, standing in profile, far arm out with the ENVELOPE)
//           "carry1".."carry4"  (Codex talker-carry-walk.png: the walk with the document BOX in both hands: contact, down, passing, up, facing right; use carryWalkPose(t) below; held box = part "box",
//           anchors gripN / gripF / boxBottom / boxTop / floor in keyAnchors(view).anchors)
//           "walk1".."walk4"  (Codex talker-walk.png: contact, down, passing, up, profile facing right; use walkPose(t) below, it picks the drawing per phase)
//           Set pieces (desk, chair, shelf) are NOT drawn by these keys (the scene draws them): CONTACTS_PX / contactsH(view) says where they touch him, in H from his origin
//           (x = the key's centre line, y = his lowest sole). Held props are parts of the figure: folder (kneel), box (carry), envelope (give; its free end = contactsH("give").envelopeFree,
//           the grip under the hand = .envelopeGrip: meet the Teller's take envelope there). A drawing facing right; flip -1 faces left.
//           "close" (head + shoulders, y = the chin; "head" = the neutral close-up)
//     H     head height px (crown to chin in the 3/4 view). Full figure ~6.65 H tall. The walk and gesture keys are drawn smaller in the sheet:
//           their H is their own head size (the figure is as tall as the turnaround's at the same H).
//     pose  { bone: deg } relative to the drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN,
//           thighF shinF footF, armN foreN handN, armF foreF handF (N = near / screen-left limb, F = far / screen-right; sit has pelvis torso neck head only);
//           thighNS etc. = foreshorten 0..1; at: [dx, dy] H; ground: true = lowest shoe point on y; over: [parts] drawn over the body;
//           blink 0..1; mouth 0..1 (talk)
//     expr  close-up only: "neutral" | "amused" | "concerned" | "speaking" (the sheet's four heads, in the sheet's order; speaking = the open mouth)
//     flip  -1 mirrors (faces screen-left)
//     look  { colors: { jacket|collar|tie|leg|skin: "#rrggbb" }, body: { w, h }, head: another actor } (actor.mjs)
//   walkPose(t) -> pose for the walk key (held, small bob: see the note at the function); WALK.stride = H per half cycle
// Parts: legN/legF (trousers), bootN/bootF (shoes; trace_vt and actor.mjs call the shoe part "boot"), jacket (hem follows the thighs), sleeveN/F (with the
// shirt cuff), handN/F, collar (shirt), tie, neck, hair, ear (earN/earF front and back), face (skin, eyes, brows, mouth). Limbs are logged for armcheck / legcheck.
import { actingActor } from "./face-fx.mjs";   // makeActor (folklore actor.mjs) + this cast's blink / speaking mouth / neck under-fill (face-fx.mjs)
import { keyInfo, makeWalk } from "./lean.mjs";
import { RIG, EXPR } from "./talker-rig.mjs";
export { EXPR, keyInfo };
export const drawTalker = actingActor({ dir: new URL("../trace/talker-body/", import.meta.url), RIG, EXPR, name: "talker", who: "talker" });
// a key's origin, Hpx, joints and set / prop anchors in H from the figure origin (x right, y up): keyAnchors("give").anchors.freeEnd ...
export const keyAnchors = (view) => keyInfo(drawTalker, view);
const cyc = (t) => Math.cos(2 * Math.PI * t), syc = (t) => Math.sin(2 * Math.PI * t);
// walk cycle = limited animation from the four panel drawings walk1..walk4 (contact, down, passing, up; profile facing right), the same call as lean / compact:
//   walkPose(t, { step, plant }) -> { view, at, phase }: t = steps walked (1 = the 4 drawings once); pose: { ...walkPose(t), ground: true }, view "walk1" (any); the scene moves x by
//   step * t * H px (default step = walkPose.step, the natural step in H). plant (default) shifts the drawing back by `at` so the planted shoe (heel on contact / down / passing, toe on the
//   up key) stands still while its drawing is held. The arms are rigged: swing them yourself (armN +, armF -, deg) or use armSwing(t) below.
export const walkPose = makeWalk(drawTalker, { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" });
export const WALK = { stride: walkPose.step, cycle: 2 * walkPose.step };   // H per step / per two steps
// arm counter-swing as Papa's (folklore papa.mjs): the drawings show the near arm back and the far arm forward; over the second step the arms swap (full at phase 5 of 8).
// t = steps walked; returns { armN, foreN, armF, foreF } in deg to spread into the pose
const SWING = [0, 0, 0, 0.2, 0.6, 1, 0.8, 0.4];
// (scaled 0.65, and 0.3 on the passing drawing where both arms hang side by side: the traced sleeves open holes at full Papa amplitude)
export function armSwing(t, amp = 1) { const u = SWING[Math.floor((((t / 2) % 1) + 1) % 1 * 8 + 1e-6) % 8] * amp * (walkPose(t).view === "walk3" ? 0.3 : 0.65); return { armN: 26 * u, foreN: 4 * u, armF: -22 * u, foreF: -4 * u }; }
// the old single walk key (the sheet's own, "walk") stays as it was: one drawing held, a small bob
export function walkKeyPose(t, extra = {}) { return { ground: true, torso: 0.8 * syc(2 * t), ...extra }; }
// ---- Codex cycle keys (round 2): the same 4-drawing limited animation as walkPose, for the box carry / the umbrella walk ----
// {carry,umbrella}WalkPose(t, { step, plant }) -> { view, at, phase }: exactly walkPose's call; t = steps walked (1 = the 4 drawings once); pose { ...pose, ground: true }, view "carry1" (any); the scene moves x by
// step * t * H px; plant (default) keeps the planted shoe still while its drawing is held (heel on contact / down / passing, toe on the up key). Held props are parts of the drawings (the box): leave the arms at 0.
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
export const carryWalkPose = makeCycle(drawTalker, ["carry1", "carry2", "carry3", "carry4"], { carry1: "heelF", carry2: "heelF", carry3: "heelN", carry4: "toeN" });
export const CARRY = { stride: carryWalkPose.step, cycle: 2 * carryWalkPose.step };   // H per step / per two steps
