// After you: MIO OF ICE, shots 14-40 (A2, 23 Dec 2026). A changed girl, not a copy of the thing: yellow scarf, black fringe, red jacket with blossoms under the ice, her own sad face as one thin mask. Truth: key-I7 (36), key-I8 (38), key-I1 (29).
// ============================== USAGE ==============================
//   import * as MI from "./folklore/cast/bt-mice.mjs";      BT.resetIds() + BT.mood(..) first in every frame. Screen px, pure functions of the numbers you pass. k = px per hh (head height).
//
//   MI.mice(pose, st) -> { back, front, claws, at }     draw: back, [Taro / bell where noted], front, claws.   st = { x, y (centre of her head = BP.VIEWS[v].heads.mio), k, yaw, t } +
//     all poses   expr, look: [lx, ly], blink 0..1, talk 0..1 (only the snow in her mouth trembles), pitch, roll, tears 0..1, wind -1..1 (scarf), rim: { side: -1 | 1, col, a }, warm 0..1 + from: [x, y] (lamp / window light), sway -1..1 (hair), snow 0..1, seed, owner "mio"
//     at          crown chin mouth eyeL eyeR cheekL cheekR neckTop + what the pose names
//     "shoulder"  OPEN 23 25a, HIGH 31a: from behind, bust; holes in her let the picture shine through. solid .9 (opacity).  OPEN: warm .8, from the door
//     "thruBack"  THROUGH 27: whole back. burst 0..1 = he runs through (0 whole, .5 only flakes, 1 closed; 0.4-0.6 s), through: [x, y] where he hits her. Turn: yaw 180 -> 20 (bodyYaw = the body, leave it 5 f behind)
//     "hooked"    BEHIND 29 34b: the arch of shot 1 of loose snow, scarf round it, her mask hangs beside his cheek. Draw Taro AFTER it. arch: { from, top } (default BP), swing 1 (0 = freezes, 34b), roll
//     "tall"      ASIDE 30: whole, slim, bent, at the left edge. lift 0..1 (the head comes up); "no" = yaw 50 -> 38 -> 60; ground 1560
//     "chase"     CHASE 33: phase 0..1 per TWO stamps: the left-hand foot lands at .5, the right-hand foot at 0 / 1 (stamp n of x.cues.stamps -> phase n / 2); back = the leg behind Taro, then Taro may stand between back and front; veil 0..1 snow over her; ground 1500; each foot throws its own snow in the half step after it lands; at.footL / footR = where the prints burst; hits: [size, ..] one per stamp (1 = first) = she stamps through deep snow: phase may then run on past 1 (stamp n = phase n / 2), the boots go up out of the picture and come down as posts, one after the other, the snow bursts over them and hides them
//     "roar"      ROAR 36: lunge 0..1 (0.5 s: 30 % closer, the claw 50 %, crystals shoot out of the shoulders); eyes 0..1 = her own crying eyes behind the mask (1 for 4 f, default 0 = black holes); burst 0..1 = the snow the arm tears up (default lunge x .42; after the lunge pass it on, about + 1.1 a second, until 1, or it stands still in the air); open 0..1 (the claw); sway -1 (hair and scarf stream left); talk = the snow in the hole; spikes 0..1; at.hole (the cold light, for PR.inhale), at.claw, at.fist (at lunge 0; at.zoom)
//     "door"      CUT 38: hooked over the door's edge. wood 583 (x of the wood on her side), fist: [x, y] (default on the wood), lay 0..1 (cheek comes to the wood), dripAt 0..1 (one drop falls from her fist to ground 1570; undefined = none), expr "smile", warm .85. Nothing of her head goes over the wood
//     "goes"      GOES 39: from the door toward us. step 0.. (1 = one step), fist: [x, y] (BP fist), r (.2 k), open 0..1 (cracks, then lobe by lobe). Draw front, PR.bell({ x, y = at.fist, r: .16 k }), claws
//     "awaySmall" LAST 40b: whole, from behind; step 0..; you shrink k and lift y; at.bell = where the bell hangs in her right hand (draw it between front and claws)
//
//   MI.snowFace(o) -> { back, front, at }    her head alone (SNOWF 24, FREE 31b, SHAKE 35b): full header in bt-mice-face.mjs. draw s.back, face.back, s.front, face.front with s = MI.scarf({ x, y: y + .62 k, k, yaw: yaw * .3, frost: .7, snow: .6 })
//     expr plead | shock (24) | worried (29) | long + cloud, drop, skin 0..1 (31b) | shake -> { from: "shake", to: "decide", u } (35b; yaw -14..14) | ohno (39) | smile (38) | roar (36)
//   MI.scarf(o), MI.scarfRound(o), MI.scarfCloth(P, o)    THE scarf, also for the human Mio (frost 0): header in bt-mice-scarf.mjs
//   MI.growth(outline, u, o) -> svg    ice creeps over cloth you have drawn: needles, then plates, frost flowers at the front line; blossoms stay visible. u 0..1. BACK 14b: outline = her back [[x, y], ..], o = { k, from: [x, y] middle of the hem, to: [x, y] middle of the collar, seed }; hem at 3 hh under her head: u 0 -> .5 shows it reach the scarf's end (.22 = the state of the whole girl, not this u)
//     GRAB 18: outline null, o = { k, along: [[x, y] mitten tip, .., elbow], w: half width px | (s) => px, seed } once per arm, u 0 -> 1.   Shoulders' edge (16, 17): outline = the shoulder strip, from = its outer edge, u .25.   more: size .15 (hh per crystal), op .74
//   MI.frostHands({ L: [x, y], R: [x, y], h: 560, turn 0..1 (backs -> palms), crumble 0..1 (one lobe falls and grows again), which "R", t, cuff }) -> svg     HANDS 22: you see the set between the pieces
//   MI.bellHand(mode, { x, y, r (= the bell's), u 0..1, t, .. }) -> { under, over, move: [dx, dy], at }     draw under, PR.bell at x + move[0], y + move[1], over.   ang = way the hand points (180: arm from the right; "open" default 0: from the left), side -1 | 1 (thumb), arm px
//     "lump" 25b: shake 0..1 (give 0..1 = lets go, sinks)    "fist" 35a: u 0 beside it, 1 shut round it    "open" 39: u 0 shut (cracks first) .. 1 open, wet 0..1
//   MI.iceBoot({ x, y (middle of the sole), w (heel to toe), dir 1 | -1, ang (+ = toe down), top: [x, y] (where the leg leaves the picture), shoot 0..1 (32: crystals up the leg), snow 1 }) -> { svg, at: { toe, heel, ankle } }
//   Sizes (KB svg): faces 60-70, figures 150-230 (thruBack 255 while she is flakes), growth 20-45, hands 55 / 110, boot 40-50.
// ===================================================================
export { scarf, scarfRound, scarfCloth } from "./bt-mice-scarf.mjs";
export { snowFace } from "./bt-mice-face.mjs";
export { cheekClaw, roarClaw, snowBurst } from "./bt-mice-claw.mjs";
export { growth, bellHand, iceHand, frostHands, iceBoot, frostFlower } from "./bt-mice-parts.mjs";
export { mice, MICE_POSES } from "./bt-mice-fig.mjs";
