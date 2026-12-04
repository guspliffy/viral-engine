// The Tokoloshe: the girl (about 10) and gogo (her grandmother), PORTED from the Adze rig (legend-adze-people.mjs, itself the Erlking rig): the same projected 3D skeleton
// (figure space, yaw / pitch / twist / bend / side, arms solved by 2D IK to targets, legs FK or free directions), painted shapes (flat fill + ONE hand-cut shade crescent + tone
// patches + swelling ink + a painted rim light), almond-eye faces, simple mitten hands, cloth folds. Prefix TP. Spec: storyboards/series/legend/tokoloshe/DESIGN-PEOPLE.md.
// Colours: LK.M people keys only (legend-tokoloshe-look.mjs) after LK.mood(threat), set by the board. No kit skins. Deterministic: hash() seeds only (time comes in as t).
//
// USAGE
//   import * as TP from "./legend-tokoloshe-people.mjs";        TP.resetIds() once per frame (after LK.mood(...));
//   const gi = TP.girl({ light, t });  const go = TP.gogo({ light, t, grey: 0..1, slip: 0|1, waist: 0|1 });      // ch = { name, prop, o }
//   svg = TP.drawFigure(ch, pose, at)    at = { x, y, u, k, yaw, rot, owner, on, only }: x, y = origin in px (standing: the ground point under the figure; lying poses: the soles,
//        the body lies on the horizontal line through y), u = px per u (1 u = 1 cm; girl 138 u, gogo 152 u as she stands stooped) OR k = px per head height, yaw deg (0 = faces the
//        camera, +90 = faces screen-right, 180 = back), rot = deg the whole figure turns on screen (lying: +90 = head to the RIGHT, -90 = head to the left), owner = log name, on = floor
//        surface id for the feet log, only = ["far","core","near","armL","armR"] partial draws for layered pairs.
//        pose = TP.pose(who, name, t, o) | TP.stand(t, o, who) | your own table: root [X,Y,Z] u, pitch, bend, side, twist, shUp, head { yaw, tilt, nod }, lookAt [px,py],
//        legs { L|R: { hip, knee, splay, foot } deg  OR  { thighDir, shinDir, footDir, soleDir } figure-space vectors (free legs: a shin hanging off a bed) },
//        hands { L|R: { at [X,Y,Z] u figure space: where the GRIP lands | px [x,y] screen target (TP.joints(...).Jp.shoulderL etc.) | aim [screen deg 0 = right, 90 = down, -90 = up ; reach 0..1]
//        (a screen-direction arm: no px needed) ; pose "open"|"palm"|"grip"|"hold"|"point"|"pinch", ang, elbow 1|-1, holds, hide, wet 1 (3 wet streaks on the wrist) } }, expr, blink, breath, t,
//        at: { yaw, rot } the staging hint the named pose carries (your `at` wins).
//   o (factory): light "NIGHT"|"MOON"|"DARK"|"YARD"|"NEST"|"LAMP"|"RELIEF"|"MORNING" (rim + skin of the state; the board sets LK.mood(LK.STATE[light]) itself), lampSide +1|-1 (light on
//        screen-right | left), grey 0..1 (gogo: LIMP, skin greys toward M.gogoTempleT, lips lose warmth), slip 0|1 (gogo: the doek slipped back 2 u, grey temple marks), waist 0|1 (gogo: the
//        morning ochre cloth), t.
//   EXPR (pose.expr): { open 0..1.3 (lids), brow (-1 firm / drop .. +1 fear/worry, inner ends up), smile, look, lookY, talk 0..1, part (mouth open 0..2), shut, scream, glint 0..1, gap 0|1
//        (the girl's tooth gap, shows when the mouth is open), wet 0|1 (3 painted wet glints on the girl's brow) }. Girl default brow 0 (short level brows), gogo default open .8 (heavy lids).
// POSES (TP.POSE_NAMES; TP.pose(who, name, t, o): o.flip = mirrored (head left / facing left); o.k 0..1 blends the keyed ones; o.expr merges; o.noBlink)
//   girl: stand, bare_feet, asleep_foot (1,7; k 0 foot hanging .. 1 foot pulled up; o.eyes = eyes open, 11), fan (5, o.t = 3 Hz hand), brick_slide (6), brick_sill (6, tiptoe + smile),
//        whisper (12), wick (13, hand on the lamp wick wheel: o.R px), blanket_fling (13, k), sees_dent (14), kick (15, k 0 knees up .. 1 heels out), snatch (18, stone in the fist),
//        leap_crouch / leap (19), eyes_stone (23, k 0 eyes on the fist .. 1 on the window), stone_up (27), throw (28, k 0 wind .. 1 release), yank_brick / slam_shutter / shove_brick (30),
//        understands (34, k), held (20 / 31: sideways in gogo's lap; o.R px for the fist), shake_gogo (26: both hands on gogo's arm: o.L / o.R px)
//   gogo: stand, asleep (5, 12), jolt (16), catch (19), hold (20-21: o.L px arm round the girl, o.R px hand over her fist), hand_edge (24), limp (26, k 0 .. 1; use gogo({ grey })),
//        gasp (31, k 0 gasp .. 1 hug; o.L / o.R px), sweep (32-33, k 0 reach .. 1 drag), at_nest (34)
// PROPS (placeholder shapes at DESIGN-SETS sizes, hung from the hand grip by contacts.mjs heldProp, logged): TP.held(ch, pose, at, { kind: "stone"|"brick"|"broom", hand: "R"|"L", rot, grip })
//   -> svg;  TP.prop(kind, x, y, k, o).  stone 7 x 5.5 u, brick 22 x 10.5 u (on edge), broom handle 110 + bristles 35 (origin = the grip, 40 u below the top of the handle).
// ANCHORS: TP.joints(ch, pose, at) -> { J, Jp, R } (px joints: pelvis head neck chest waist shoulderL/R elbowL/R wristL/R gripL/R kneeL/R ankleL/R hipL/R), TP.anchors, TP.project, TP.faceAt(ch, pose, at).
// LOGS: every arm logArm, every hand logHand, every head logHead (limbs.mjs), standing feet logFoot, held props logProp (contacts.mjs): armcheck / handcheck / contactcheck see them.
import * as LK from "./legend-tokoloshe-look.mjs";
import { headPath, talkMouth, resetIds as resetLegend } from "./legend.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";
import { heldProp, logFoot } from "./contacts.mjs";

const { M, INK, hash, mix, lerp } = LK;
const D2R = Math.PI / 180, f = (v) => Math.round(v * 100) / 100, cl = (v, a, b) => Math.min(b, Math.max(a, v));
let UID = 0, IS = 1, CUR = { who: "girl" };   // IS: ink scale of the figure being drawn (bodies 1.0 u, faces 0.8 u), pinned to 2.5 px (far) .. 4.5 px (close-up) on screen
const inkScale = (ku) => Math.min(4.5, Math.max(2.5, 0.4 * ku)) / ku;
const FW = () => 0.7 * IS;
const uid = (p) => `tp${p}${UID++}`;
export function resetIds() { UID = 0; resetLegend(); }
export const hashSeed = hash;
export { hash };
const eyeW = () => M.girlDots;
const mouthIn = () => mix(M.girlSkinT, M.girlStitch, 0.5);

// ---- figures (u = cm; Y up from the ground; torso levels [Y, half width, half depth, forward shift in profile])
const FIG = {
  girl: { hh: 27.6, rx: 11.1, ry: 13.8, chin: 1.0, ear: 2.7, headY: 122.5, shY: 105, shX: 13.3, hipY: 62, hipX: 5.4, thigh: 30, shin: 28, ankle: 5, foot: 21, ua: 24, fa: 22, hand: 16.6,
    torso: [[107, 13.4, 7.6, 0], [94, 13.8, 8.4, 1], [79, 12.4, 7.8, 0.5], [64, 12.8, 7.8, -0.5]], armW: [7, 6, 4.8], legW: [7.4, 6, 4.8], neckW: 5.6 },
  gogo: { hh: 24.7, rx: 10.2, ry: 12.35, chin: 1.0, ear: 2.2, headY: 137, shY: 119, shX: 14.2, hipY: 72, hipX: 8, thigh: 34, shin: 33, ankle: 6, foot: 22, ua: 26, fa: 23, hand: 17.5,
    torso: [[121, 14.4, 8.6, 0], [108, 15, 10, 1.2], [92, 13.2, 9.2, 0.5], [74, 16.2, 10.6, -1]], armW: [8, 6.8, 5.4], legW: [10, 8, 6.2], neckW: 7 },
};
export const SETS = Object.fromEntries(Object.entries(FIG).map(([k, v]) => [k, { ...v, head: v.headY / v.hh, H: { girl: 138, gogo: 152 }[k] }]));
const UHH = { girl: 27.6, gogo: 24.7 };
const SKIN = { girl: ["girlSkin", "girlSkinT"], gogo: ["gogoSkin", "gogoSkinT"] };

