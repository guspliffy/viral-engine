// La Lechuza (new version): LUZ (11), the heroine (task B, 22 Dec 2026). Soft puppet, every curve typed off key I1, I4, I6; older than the keys' round child. Files: lz-luz-head.mjs, lz-luz-body.mjs (internal), proof + gate board: lz-luz-proof.mjs.
// ============================== USAGE ==============================
//   import { luz, luzAt, luzHead, luzBody, blinkAt, ease, LUZ_EXPR, LUZ_POSES, LUZ_ARMS } from "./folklore/cast/lz-luz.mjs";      per frame: LZ.resetIds(); LZ.mood(...) first.
//   THE LIVING WAY (take this one): luzAt(pose | t => pose, t, (t) => st, (t) => head) -> { back, front, hands, svg, at }      state and face as FUNCTIONS of the shot's time: the plait, the ribbon and the hem then trail her by themselves, blinks are in.
//   ONE STILL: luz(pose, st, head), the same result. Draw order: back, front, [what she holds: Nico, blanket, sock], hands. `svg` = all of it when nothing is held.
//   st   x, y = the REST CENTRE OF HER HEAD on screen = LP.VIEWS[...].heads.luz, k = px per hh. The head is set on the body for you (leans, drops and slides included).
//        t, seed, breath (1; 0 = held), lean / roll / yaw (deg, SCREEN directions; override the pose's own), pitch, leanAdd (on top), drop (hh, down), flip (mirror the body), rim { side: -1 | 1, col, a }, sway (hem; luzAt does it)
//        arms: a name (LUZ_ARMS: front / side / back / sit) | { from, to, u } (12-20 f)      armL / armR = the arm at SCREEN left / right: [x, y] px = the hand's grip lands there | { px, pose, aim, el, ... } laid over the typed arm | null = hidden
//        plait: false | { mode: "over" (front of the shoulder), over: [x, y] px } | { mode: "down" (her back), layer: "back" | "front", aim deg (90 hangs, -28 flies), wind deg, swing deg, bend }: only to override the pose
//   head yaw (+ = screen right; -180..180, all drawn: front, three-quarter, profile, 120-165 from behind with a cheek, 180), pitch (+ down, -18..20), roll (+ clockwise), look [x, y] -1..1 (screen; beats the expression's own), talk 0..1, blink 0..1, tear 0..1
//        expr: name | { from, to, u } | { name, ...fields }: calm curious (1) wary (3a, 5a) relief (4a) panic (4b) shout (7a, 8) listen (5b, 13, 21a) wide (7b, 21a) brave (10c, 15a) hope (10d) empty (10d) dread (4a, 14a) tender (16) blessed (17) knows (18b) laugh (20) cold (20 end) scream (22a)
//        Turning: look first, yaw 3-4 f later with ease(), 60 deg in 8 f holds. 18b: tender/blessed -> "knows" with yaw and roll UNCHANGED.
//   poses and their own numbers (view in brackets)
//      candle    (1 WIN) from behind left, the arm at the right holds the lit candle: candle [x, y] px = foot of the flame (WIN: LP.VIEWS.WIN.candle); null = no candle; duck 0..1 (3a). `duck` = the same with u. at.flame. rim: { side: 1, col: LZ.E.rim, a: .8 }
//      turn      (4a CRADLE) u 0 turned to the shutters .. 1 to us; hands low at the cradle's rim. Yaw 96 -> 10 is yours, or it follows u
//      bust      (4b LFACE, 7b SOCK) arms "down" | "open" (both palms up for the sock, plait blows behind) | "chest" | "both" (fists at the chest) | "mouth"
//      bolt      (5a BOLT) both fists on the bolt at screen left: armL / armR [x, y] = two points on the bolt (default sits left of her chin); pull 0..1
//      ear       (5b EAR) bust, leans to screen right, a fist at her chest        backPair (5c DEEP) from behind; turn the head with yaw 162 -> 110
//      leap      (7a JUMP) u 0..1 in the air (plait sinks from .45); move y and k yourself        stand (7a) lands: u 0..1 straightens; arms "out" | "down"; whole body to the soles (y + 5.1 k)
//      backUp    (8 ROOF) from behind, chin up, fists        backSmall (11, 12 FRONT) from behind, whole; arms "one" (blanket hand at screen left) | "both" (I4); step 0..1 = one step back      tiny (3c TILES) both hands at the shutters
//      runCatch  (10c FLY3) from behind, runs, arms up: phase (steps, about 3 a second), u 0..1 = throws herself
//      kneel     (10d CATCH) slide 0..1 comes in on her knees; arms "bundle" (it lies in her arms: at.arms) -> "blanket" (both hands hold the edge over her lap: at.grip, at.lap)
//      lean      (13 LEFTW) ear on the wall at SCREEN RIGHT, palm flat on it; 14a RIGHTW: flip: true = wall at screen left; u 0..1 = comes to it. Wall surface about .45 k beside the head centre
//      armsIn    (15a RIGHTW) u 0 palms on the feathers .. 1 in to the shoulders, to screen LEFT (flip: false = right). Draw the feathers AFTER her front, their edge through at.slot (two points)
//      out       (15c) u 0..1 falls back and sits, him in her arms (feathers were at screen left)        sit (16, 18b WALL) arms "sock" | "up" (sock higher) | "hug". Nico: nico("held", ...) between front and hands; at.nico, at.lap, at.foot, at.arms; sob 0..1 shakes her
//      cheek     (17 LCLOSE) bust, one arm round him. Put C's nico("hairBig") at about (285, 1450): at LP's (330, 1370) his crown covers her speaking mouth
//      door      (20 HOME) back on the door, laugh 0..1 shakes her and throws the head back        slit (21a SLIT) hands at the shutter, armL [x, y] = the leaf's edge        shoutOut (22a OURS) one hand on the wood, one out to us: armR [x, y]
//   at   px: headAt, neck, chest, shoulderL / R, handL, handR (grips), grip [L, R], lap, arms, + the head's crown chin mouth cheek eyeL eyeR ear neckTop nape bow plaitTip
//   luzHead(o) -> { back, front, at }, luzBody(pose, st) -> { back, front, hands, at }: the halves; body.at.plait goes into luzHead's `plait`.
//   Weight 41-69 KB. Hands are lz-hands.mjs. Pure functions of their numbers: no state, no random, no clock.
// ===================================================================
import { luzHead, EXPR as LUZ_EXPR, blinkAt } from "./lz-luz-head.mjs";
import { luzBody, headOf, LUZ_POSES, LUZ_ARMS, ease } from "./lz-luz-body.mjs";
import { clamp } from "../../legend-lz-look.mjs";
export { luzHead, luzBody, LUZ_EXPR, LUZ_POSES, LUZ_ARMS, blinkAt, ease };
export function luz(pose, st = {}, head = {}) {
  const b = luzBody(pose, head.roll === undefined ? st : { ...st, headRoll: head.roll }), h = luzHead({ t: st.t ?? 0, seed: st.seed ?? 5, rim: st.rim, ...b.at.headAt, plait: b.at.plait, ...head });
  return { back: h.back + b.back, front: b.front + h.front, hands: b.hands, svg: h.back + b.back + b.front + h.front + b.hands, at: { ...b.at, ...h.at }, b, h };
}
// the living way: state and head as functions of time
export function luzAt(pose, t, stF, headF = () => ({})) {
  const memo = new Map(), at = (q) => { const key = Math.round(q * 1e4); let v = memo.get(key); if (!v) { const s = { ...stF(q), t: q }, p = typeof pose === "function" ? pose(q) : pose, h = headF(q), a = headOf(p, s).headAt; v = { x: a.x, y: a.y, roll: h.roll ?? a.roll, yaw: h.yaw ?? a.yaw, k: a.k }; memo.set(key, v); } return v; };
  const st = { t, ...stF(t) }, hd = headF(t), v = (a, b) => (at(t - a).x - at(t - b).x) / (st.k ?? 300) / (b - a);
  return luz(typeof pose === "function" ? pose(t) : pose, { sway: clamp(-v(.05, .2) * .5, -2, 2), ...st }, { blink: blinkAt(t, st.seed ?? 5), past: at, ...hd });
}
