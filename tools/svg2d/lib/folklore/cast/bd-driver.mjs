// Only in the mirror: THE DRIVER, whole man: movement base body (person(), reach(), scene()) + his head + the white towel. A2, 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as DR from "./folklore/cast/bd-driver.mjs";      per frame: BD.resetIds(); DR.resetIds(); BD.mood("night"); then
//   const d = DR.driver(pose, st)    -> { back, body, front, hands, at, notes }      draw: set.back, d.back, d.body, d.front, (steering wheel, dash), d.hands
//   st, all poses: x, y, k = head centre at rest + px per hh (default: the plan's view) | yaw = BODY (+ faces screen right) | headYaw headPitch headRoll = the head on top of the body
//        expr look talk blink sweat tear grey wet t seed rim   = driverHead() (its own header) | lean 0..1 toward the wheel / camera | breath (default 1) | shrug 0..1
//        dark 0..1 = he is a dark shape near the camera | past: (t) => ({ x, y, roll }) = the head's place earlier: hair and towel ends lag
//        towel: "neck" (default in wheel, bust, profile, rear) | "none" (default outside) | belt 0..1 (default 1 in wheel) + beltFrom [x, y] = its anchor on the door post
//        pressed 0..1 = three finger dents press into the shirt on his shoulder (screen left in front views); nobody is there
//   poses  "wheel"     shots 1, 2, 11, 12, 20. st.hands [[x, y] screen left, [x, y] screen right] (default BP.TWIN.hands), steer deg (-15..15) carries the hands round the wheel
//                      free: { do: "towel" | "eyes" | "pull", u 0..1 } his hand nearest the mirror leaves the rim and comes back:
//                        towel (11, about 1.5 s): takes the towel from his neck, throws it up; at u .8 it lies spread over st.mirror (default the plan's), from there the set's towel takes over
//                        eyes (20, about 1.8 s): wipes his eyes      pull (20, about 1.2 s): takes the towel off the mirror and drops it on the dash (st.dashAt [x, y])
//          "bust"      FACE, TURN, SMALL, REVEAL: shoulders, collar, arms hang        "rear"  19: the same, big and dark
//          "profile"   6, 16. mic 0..1 = the near hand lifts the microphone to his lips (put the prop at at.grip, angle at.gripAng); hands[1] = the wheel at the right edge
//          "stand"     22: feet on the ground, weight on one leg, near hand on st.dent [x, y]
//          "behind"    28: over his shoulder. give 0..1 = he lifts his hand and lays it on st.reach [x, y]; step 0..1 = half a step nearer
//          "handsPast" 24: only the two forearms and hands from his own eyes. hands [[x, y], [x, y]], grip 0..1
//   at = the head's at + { neck, shoulderL, shoulderR, wristL, wristR, gripL, gripR (HIS left / right), grip, gripAng, press, towel }
//   DR.makeDriver(o) = the person for any move of the base (MOVES), o = { grey, wet, dark, towel }
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import * as BP from "../../legend-bd-plan.mjs";
import { driverHead } from "./bd-driver-head.mjs";
import { camera, scene, reach, solved, surf, resetIds } from "../base/figure.mjs";
import { person, SHAPE, ringsFor, shirtCollar } from "../base/wardrobe.mjs";
import { colour, trousers, shade, vline, buttons } from "../base/garments.mjs";
import { standing } from "../base/stand.mjs";
import { TOM_PROP } from "../base/people/grave.mjs";
import { add, sub, mul, mv, unit, lerp, clamp } from "../../kit/skeleton.mjs";
export { resetIds };
const { M, E, mix } = BD, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const DRIVER_PROP = { ...TOM_PROP, H: 6.45, hip: 3.3, shoulder: 5.02, neck: 5.2, head: 5.92, sw: 0.56 };
const tone = (o) => (c) => { let v = c; if (o.wet) v = mix(v, "#20303a", 0.16 * o.wet); if (o.grey) { const p = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)), g = Math.round(p[0] * .32 + p[1] * .5 + p[2] * .18), h = g.toString(16).padStart(2, "0"); v = mix(mix(v, `#${h}${h}${h}`, .85 * o.grey), "#8fa39c", .25 * o.grey); } if (o.dark) v = mix(v, "#0a1216", .72 * o.dark); return v; };
export function makeDriver(o = {}) {
  const T = tone(o), sh = colour(T(M.shirt), T(M.shirtS), T(M.shirtL)), SK = { f: T(M.skin), s: T(M.skinS), l: T(M.skinL) }, prop = { ...DRIVER_PROP };
  return person({
    id: o.id ?? "driver", kind: "man", prop, handLen: 0.6, headSize: 1, skin: SK, hangOut: 0.19, neckR: 0.2, rings: ringsFor(prop, SHAPE.man, { w: 1.08 }), waist: prop.hip + 0.32, skirtLen: 0.4,
    top: { c: sh, marks: (q) => shade(q.S, q.n, sh.d, 0.45) + vline(q.S, 0, 0, q.n, sh.d, q.w * 0.6) + buttons(q, q.S, 4, [0.2, 0.42, 0.64].map((v) => v * q.n), T(M.button)) },
    collar: (q) => shirtCollar(q, sh, SK, 0.95),
    arm: { widths: [0.16, 0.17, 0.155, 0.12], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.74, widths: [0.25, 0.26, 0.27, 0.285], cloth: () => sh, cuff: 0.1 } },
    leg: trousers(prop, { up: 0.24, w: 0.52, d: 0.38 }), legC: { f: T(M.pants), d: T(M.pantsS) },
    foot: { w: 0.17, h: 0.23, ankle: 0.14, shaft: 0.14, up: 0.2, col: () => ({ f: T(M.shoeM), d: E.ink }) },
    head: (st, a) => driverHead({ ...a, ...(st.headO ?? {}), t: st.t ?? 0, seed: st.seed ?? 3 }),
  });
}
const V = BP.VIEWS, DEF = {
  wheel: { ...V.FRONT_IN.heads.driver, towel: "neck", belt: 1, tilt: .08 }, bust: { ...V.FACE.heads.driver, towel: "neck", tilt: .06 }, rear: { ...V.REAR.heads.driver, towel: "neck", dark: .7, tilt: .05 }, profile: { ...V.PROFILE.heads.driver, towel: "neck", tilt: .04 },
  stand: { ...V.SHOE.heads.driver, towel: "none", dent: [945, 960], tilt: .1 }, behind: { ...V.HAND.heads.driver, towel: "none", reach: [V.HAND.reach.x, V.HAND.reach.y], tilt: .08 }, handsPast: { x: 545, y: 1830, k: 390, yaw: 180, towel: "none", tilt: .9 } };
export function driver(pose, st0 = {}) {
  const D = DEF[pose]; if (!D) throw new Error(`bd-driver: no pose "${pose}" (have ${Object.keys(DEF).join(", ")})`);
  const o = { t: 0, ...D, ...st0 }, k = o.k, bodyYaw = pose === "handsPast" ? 180 : st0.yaw ?? D.yaw, P = makeDriver(o), st = standing(P, { t: o.t, yaw: bodyYaw });
  const c0 = camera({ x: 0, y: 0, k, yaw: 0, tilt: o.tilt }), h0 = c0.px(solved(st).J.head), cam = camera({ x: o.x - h0[0], y: o.y - h0[1], k, yaw: 0, tilt: o.tilt });
  st.headO = { yaw: bodyYaw + (o.headYaw ?? 0), pitch: (st0.pitch ?? D.pitch ?? 0) + (o.headPitch ?? 0), roll: o.headRoll ?? 0, expr: o.expr, look: o.look, talk: o.talk, blink: o.blink, sweat: o.sweat, tear: o.tear, grey: o.grey, wet: o.wet, dark: o.dark, rim: o.rim, past: o.past };
  const W = (x, y, z) => [(x - cam.x) / k, (cam.y - y) / k + z * o.tilt, z], hs = o.hands ?? BP.TWIN.hands.map((q) => [q.x, q.y]);
  if (pose === "wheel") { reach(st, "R", W(...hs[0], 1.5), { pose: "fist", aim: [.35, .9, .1], palm: [0, 0, 1], swing: 35 }); reach(st, "L", W(...hs[1], 1.5), { pose: "fist", aim: [-.35, .9, .1], palm: [0, 0, 1], swing: 35 }); }
  const L = P.draw(st, cam), a = solved(st), px = (n) => cam.px(a.J[n]).slice(0, 2), ghost = { ...P, draw: (s, c) => ({ ...P.draw(s, c), lower: "", torso: "\u0001", headBack: "", headFront: "\u0001" }) };
  const R = scene([{ ...st, P: ghost }], [], cam), [A0, A1, A2] = R.svg.split("\u0001");
  return { back: L.headBack + A0, body: L.lower + L.torso + (pose === "wheel" ? "" : A1), front: L.headFront, hands: (pose === "wheel" ? A1 : "") + A2, notes: R.notes, at: { ...L.at, neck: px("neck"), shoulderL: px("shoulderL"), shoulderR: px("shoulderR"), wristL: px("wristL"), wristR: px("wristR") } };
}
