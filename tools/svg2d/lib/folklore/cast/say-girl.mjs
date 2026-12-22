// La Sayona: THE GIRL (8), her striped blanket and how she moves (A3, 22 Dec 2026). Soft puppet, every curve typed off I4, I7, I9. Her doll: say-doll.mjs.
// ============================== USAGE ==============================
//   import { girl, girlHead, girlBody, blanket, blinkAt, ease, GIRL_EXPR, GIRL_POSES } from "./folklore/cast/say-girl.mjs";      per frame: SY.resetIds(); SY.mood(...) first.
//   THE SHORT WAY: girl(pose, st, head) -> { back, front, hands, svg (all, in order), at }      one person: back, front, hands. What lies over her body but under her hands (bench top, dash, doll in the jaw) goes between front and hands.
//      st.x, st.y = the REST CENTRE OF HER HEAD on screen (exactly SP.VIEWS[...].heads.girl), st.k = px per hh. The head is set on the body for you; `head` only says what the face does.
//   head (= the options of girlHead, x y k yaw roll come from the pose unless you give them):
//      yaw (+ = screen right; -180..180, every angle is drawn: 0 front, 15-55 three quarter, 70-95 profile, 125-160 from behind with the cheek), pitch (+ down, -18..20), roll (+ = clockwise)
//      expr: name | { from, to, u } | { name, ...fields }      look: [x, y] -1..1 screen directions      talk 0..1 (small, open, round)      blink 0..1: blinkAt(t, seed)      tear 0..1 (wells, then runs down the near cheek)
//      past: (t) => ({ x, y, roll, yaw }) = the head at an earlier time: the bunches then swing after it (ALWAYS give it when the head turns or she moves)      rim: { side, col, a }      t, seed
//      expr: calm hush (4, 11: breath held) wide (3, 8) knows (7) uneasy (13, 16) tearful (17) shout (14, 20) brave (17, 26) hope (11, 21) relief (22, 28) love (30) ask (10, 29) no (34: move yaw +-9 deg at 1.6 Hz)
//      turn: eyes first (look), yaw 3-4 f later with ease(), 60 deg in 8 f holds
//   st for every pose: t, seed, flip (mirrors the body), lean (deg over the hips), breath (1; 0 = held), roll, yaw, armL / armR (SCREEN left / right arm before flip): [x, y] px = the hand's grip lands there |
//      { pose (say-hands), px | to | grip, aim, bend } laid over the pose's own | null = hidden; doll: false, dollRot, swing (its wool, deg); blanket: false; rim
//   poses (GIRL_POSES) and their own numbers:
//      lie       (4, 7) curled up on the back seat, crown to screen left, the blanket arches over her: peek 0 (edge over her brows) .. 1 (face free); the doll and its kiss always show. The blanket is in `hands`.
//      sit       (7, 10, 11, 14) up on the seat, facing us, blanket round her. arms: "hug" (default) | "mouth" (hand over her own mouth) | "reach" (for the phone, screen left; armL for another place) | "free" | "shout" | { from, to, u }
//                off 0..1 = throws the blanket off (12-18 f): the arms do it by themselves, the doll drops into her lap; after it arms "free" / "shout"
//      between   (16, 12-15, 21-27: I4) between the front seats, blanket over her shoulder. arms "hug" | "brave" (points); doll and hands are in `hands`: draw her, then the parents, or her hands over the bench
//      climb     (17, 20) u 0..1 comes up between the seats; view "back" | "front"; armR [x, y] = the mirror's lower edge (she takes it at u 1; after that move armR with the mirror); seatY = the seat back's top px. Cover y > +1.6 hh with the bench
//      push      (26: I7) from behind three quarter: d = doll({ pose: "jaw", ... }); girl("push", { ..., armL: d.at.handL, armR: d.at.handR }); order: back, front, her jaw, d.svg, teeth, d.over, hands. Shake the doll: the arms follow
//      count     (20) small behind him, both hands on the bench top: benchY px (between front and hands comes the bench)
//      held      (28) in his arms, he stands at screen right (flip: left): front goes UNDER his forearm, hands OVER his chest; at.seat = his forearm goes here, at.knees = his other arm
//      ash       (29) face, shoulder and one arm: armR [x, y] = the lid; put x, y at the frame's edge
//      run       (30) profile, whole body: phase (steps; 2.5 a second), u 0 running .. 1 her arms round Mama (armL / armR = Mama's back). Sole = y + 3.88 k
//      stand9    (31, 33, 34) I9: from behind at the table, faces screen left, one hand up in Papa's (armL [x, y]); turn: "front" = low left in 34, holds the blanket shut
//   at: headAt, neck, chest, shoulderL / R, handL, handR (grips), doll { head, kiss, ... }, + the head's crown chin mouth cheek eyeL eyeR ear neckTop tieL tieR
//   girlBody(pose, st) -> { back, front, hands, at }, girlHead(o) -> { back, front, at }: the two halves, when you need other layers.
//   blanket({ mode, x, y, k, t, u }) -> { svg, at }   "heap" (5: nothing but wool, u 0..1 = it stirs; x, y = its middle, lumpX), "lie", "shoulder", "wrap", "wings" (u = off): the same nets without her
//   Weight: 45-105 KB with blanket + doll. Under k 150 the wool strokes still cost: st.blanket false when it is out of frame.
// Pure functions of their numbers: no state, no random, no clock.   Files: say-girl-head.mjs, say-girl-body.mjs (internal), proof: say-girl-proof.mjs, gates: say-girl-board.mjs
// ===================================================================
import { girlHead, EXPR as GIRL_EXPR, blinkAt } from "./say-girl-head.mjs";
import { girlBody, blanket, GIRL_POSES, ease } from "./say-girl-body.mjs";
export { girlHead, girlBody, blanket, GIRL_EXPR, GIRL_POSES, blinkAt, ease };
export function girl(pose, st = {}, head = {}) {
  const b = girlBody(pose, head.roll === undefined ? st : { ...st, roll: head.roll * (st.flip ? -1 : 1) }), h = girlHead({ t: st.t ?? 0, seed: st.seed ?? 3, rim: st.rim, ...b.at.headAt, ...head });
  return { back: b.back + h.back, front: b.front + h.front, hands: b.hands, svg: b.back + h.back + b.front + h.front + b.hands, at: { ...b.at, ...h.at }, b, h };
}
