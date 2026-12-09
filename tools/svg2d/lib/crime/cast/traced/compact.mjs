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
//            body: { w, h } 0.85..1.15 / 0.9..1.1 (the head keeps its size), head: another actor (talkerHead / tellerHead from lean.mjs, or any traced actor)
//   parts: vest, sleeveN/F, handN/F, collar (shirt), belt, neck, face (bald head), ear (earN/earF front + back), legN/legF, bootN/bootF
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
import { keyInfo, makeWalk } from "./lean.mjs";
export { talkerHead, tellerHead, keyInfo } from "./lean.mjs";
export const drawCompact = makeActor({ dir: new URL("../trace/compact/", import.meta.url), RIG, EXPR, name: "compact" });
export const walkPose = makeWalk(drawCompact, { walk1: "heelN", walk2: "heelN", walk3: "heelN", walk4: "toeN" });
