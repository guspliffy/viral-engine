// The COMPACT base body (crime bases sheet: compact adult, brown sweater vest over cream shirt with full sleeves, pleated trousers, bald neutral head),
// traced from the sheet and rigged with the shared folklore traced-actor system (lib/folklore/cast/actor.mjs makeActor; every part is the sheet's own
// drawing, trace/trace_crime.py -> trace/compact/<view>.json.gz).
//   drawCompact({ view, x, y, H, pose, flip, id, look }) -> SVG group string        (the same call as drawPapa / drawLean)
//     view   "tq" (3/4 to screen-right, the acting view; "full" = tq) | "front" | "profile" | "back"      default "tq"
//     x, y   screen px: x = between the shoes, y = the floor (the soles)          default 0, 0
//     H      head height px (crown to chin); the figure is 7.39 H tall              default 120
//     pose   { bone: deg } relative to the sheet drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN, thighF shinF footF,
//            armN foreN handN, armF foreF handF (N = screen-left limb, F = screen-right); thighNS etc. = foreshorten 0..1; at: [dx, dy] H;
//            ground: true = lowest shoe point on y; over: [parts] drawn over the vest; under: [parts] moved behind it
//     flip   -1 mirrors (faces screen-left)
//     look   the identity layer (actor.mjs): colors: { vest, sleeve, collar (shirt), leg (trousers + belt), boot, skin },
//            body: { w, h } 0.9..1.15 / 0.9..1.1 (the head and hands keep their size), head: another actor (talkerHead / tellerHead from lean.mjs, or any traced actor)
//   parts: shadow (the sheet's soft ground oval, the four standing views only), vest, sleeveN/F, handN/F, collar (shirt), belt, neck, face (bald head), ear (earN/earF front + back), legN/legF, bootN/bootF
//   RIG POSES the traced drawings bend cleanly (bases-traced.png shows each): arm raised = tq armN -50 / foreN -75 (the elbow bends, the arm keeps its rest length);
//     hand to chest = front armN 0 / foreN 125;
//     DROPPED (review-2 note 63, the shoulder join does not meet the armhole cleanly: the sleeve lumps over the vest, an open seam): reach (tq armN 42 / foreN 38), arm out (front armF 40 / foreF -20),
//     from behind, arm raised (back armF 85 / foreF 65): use a Codex action key (kneel, desk, take) where one exists;
//     head turn = look.head: headTurn.toFront / toProfile / toThreeQuarter (the SAME body with the head drawn from another sheet view; rotating the head tips it back off the collar).
//     NOT supported: a rig-bent STEP (thighs / shins: the legs cross, the back leg thins; walk = walk1..walk4 + walkPose), head / neck turns past about 6 degrees, torso turns past 3 degrees,
//     arm angles beyond the ones above (a straight even tube, no elbow), look.body w below 0.9 (the hands keep their size). Lines are one colour (#3a2c26) and width on every part.
//   ACTION KEYS (view names, from the Codex panels compact-actions / compact-walk; set pieces are NOT drawn, the scene supplies them):
//     "kneel"  kneeling low, far hand putting a folder on a shelf board, near hand on the knee (part "folder" rides on handF; anchors: shelf board + post, floor, grip)
//     "desk"   seated at a desk, far hand resting on the desk top, near hand on the thigh (anchors: desk top, hand rest point, chair seat + back, floor)
//     "take"   standing, taking an envelope, facing screen-LEFT (part "envelope" rides on handF; anchors: grip, freeEnd = the end the giver holds)
//     "walk1".."walk4"  one stride in profile, facing right: contact, down, passing, up (one drawing per phase: walkPose(t), see lean.mjs for pose, x and plant)
//   Every key keeps the bald head on the head bone: look.head (talkerHead / tellerHead) works on all of them.
//   keyAnchors(view) -> { origin, Hpx, joints, anchors } with every point in H from the figure origin (x right, y up), as for drawLean.
import { makeActor } from "../../../folklore/cast/actor.mjs";
import { RIG, EXPR } from "./compact-rig.mjs";
export { EXPR };
import { keyInfo, makeWalk, withSheetHead } from "./lean.mjs";
export { talkerHead, tellerHead, keyInfo } from "./lean.mjs";
const compactBase = makeActor({ dir: new URL("../trace/compact/", import.meta.url), RIG, EXPR, name: "compact" });
// one face per body (see KEYHEAD in lean.mjs): the kneel and desk keys show the sheet's tq head, the walk its profile head; the take key (drawn facing screen-left) keeps its panel head
export const drawCompact = withSheetHead(compactBase, { kneel: ["tq", 0.04], desk: "tq", walk1: "profile", walk2: "profile", walk3: "profile", walk4: "profile" });
// HEAD TURN: the same body with the head drawn from another of the sheet's views (see headTurn in lean.mjs): look: { head: headTurn.toFront } on a tq body etc.
export const headTurn = {
  toFront: { actor: compactBase, views: { tq: "front", profile: "front" } },
  toProfile: { actor: compactBase, views: { tq: "profile", front: "profile" } },
  toThreeQuarter: { actor: compactBase, views: { front: "tq", profile: "tq" } },
};
export const walkPose = makeWalk(drawCompact, { walk1: "heelN", walk2: "heelN", walk3: "heelN", walk4: "toeN" }, { even: true, torso: { walk3: -2 } });   // 25 % each: walk4 is shown (the position-based cuts gave it 16 % and the 6-frame strip skipped it); walk3 leans back 10 degrees, its neighbours forward 6-18: only -2 degrees of torso (more opens a gap at the hip behind the near hand)
