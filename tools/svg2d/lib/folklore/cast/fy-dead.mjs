// The ladle (Funayurei): THE DROWNED (designer D, 23 Dec 2026). Truth: key-I1, monster-sheet, crop-face + design/DESIGN.md. The scene writers use ONLY this header.
// ============================== USAGE ==============================
//   import * as FD from "./fy-dead.mjs";      FY.resetIds() + FY.mood() first. Everything is a pure function of (t, numbers); t = seconds since the shot began.
//   ONE rhythm: they all sway 4.2 s, same phase (FD.sway(t, px)); they turn and open their hands in the SAME frame, slow and exact: feed turn / palms with (t - t0) / 0.34, it is eased inside, no overshoot. They never blink, never breathe.
//   VIEW ABOVE   const r = FD.ring(t, st) -> { behind, front, at: { heads, hands } }        1, 3, 22b, 24
//        ORDER: sea.back · r.behind · sea.mid · <g transform=b.bob> boat, girl </g> · r.front · sea.front · screen lights.        (r.front = arms, open hands and their shadow on the wood)
//        st { reach 0..1 (shot 1: 0.4 * FD.turn10((t - 0.4) / 0.4)), turnUp 0..1 (shot 3; leave it out = palms are up), near 0..1 (almost at her knees), grab 0..1 (22b: the hands close on the rim) + press px (how far the rim is under, default 10),
//             fogRow: true (the row behind the bow as far figures) / light: true (half pixels): weight,  look [x, y] (all pinpoints, default her face), cord "half" (shot 1) | "full" | "none", without [n] (0-3 left from the top, 4-7 right, 8 bottom, 9-13 the row behind the bow; right middle 5 = the man with the cord), jaw 0..1, k (size of the hands, 156), push { [i]: px } (one hand alone goes farther: FP.RING index) }
//   BEHIND AN EDGE   const c = FD.crowd(t, st) -> { back, front, at }        6, 7, 9a, 12, 15b, 16-19, 28, 33: draw c.back, then your rail / water over its lower end (front is "" unless over: true)
//        st { y (the edge, px), x0, x1, rows 1..4, k (px per head, first row), gap 1.14 (heads apart), up 1.05 (how high the heads stand over the edge, in heads), turn 0..1 + at [x, y] (from "each looks somewhere else" to "all look there"),
//             palms 0..1 (hands come up open), fists 0..1 (hands come up closed; with palms 1: the open hands close), both: true (two hands each), over: true (hands in c.front, over the rail), jaw, sway px, away: true (turn 0 = every head turned away from `at`), rim { side, col, a }, light [x, y], without [i], n, seed, below }
//   SWIM   FD.wall(t, { pass 0..1 (where the swimmer is: 0 far, 1 at us; the palms he passes turn to him), vp [540, 690], rim }) -> { back }        Grandpa after it; the free lane is 240 px to each side of the middle where a man is as big as he (k 260), 165 at k 155
//   SCOOP  const c = FD.scoopers(t, { dips = FP.SCOOPS[11], y = the edge, k, lk }) -> { back, hands, at: { cup, move } }        11: sea · c.back · c.hands (arms + the old ladle + fingers, cut off at the edge) · your rail.  FD.scoopMove(t) -> { lift, tip, dip }
//        At tip 1 a face looks through the ladle.
//   FACE_D FD.faceUp(t, u, { waterY, rim, light }) -> { back, at }        2a: rises 0-1.15 s (u overrides), water runs out of caves and mouth until 2.0, pinpoints drop to the ladle 1.55, the head tips too far 1.95-2.85. Put your rail (y 1470) over it.
//   ONE MAN   FD.deadBust(o) -> { back, front, at: { mouth, eyeL, eyeR, chin, crown, neckTop, base, shL, shR, hole, arms, hands } }      back = body + head, front = his arms and hands.  Without a boat between: back + front.
//        o { x, y (head centre), k, v 0..5 (0 long hair | 1 bald, weed | 2 short grey | 3 topknot stump | 4 half the face shells | 5 rope over the skull), yaw -92..92, pitch -60..20, roll any, jaw 0..1 (0 = shut), look [-1..1, -1..1], t, seed,
//            tilt (deg, the body: 0 upright, 180 upside down), turn (the body's yaw), neck .56 (length, hh), neckBend, base [x, y] (root of the neck, instead of neck), view "back" (we see his back: net, seam), wl 1.62 (waterline, hh under the root of the neck),
//            net -1 | 1 (over which shoulder) + float, belt, rings, idle: false (no hanging sleeves), far 1 | 2 (rows in the fog: flat), rim { side, col, a }, light [x, y], grav [x, y] (which way hair and water fall), shells, owner "dead3" (gates),
//            arms: [{ side -1 | 1 (his arm on that side of the picture), to [x, y] = WRIST, pose + to2 + u + turn (H's hand()), ang (fingers; the wrist never bends over 66 deg), thumb 1 | -1, cord, rest [x, y] (where the hand rests: fixes the bone length and
//                    the side of the elbow for the whole shot: ALWAYS give it when the hand moves), slack .36, bend 1 | -1 (forces the elbow's side), len, cut .3 (where the sleeve is torn), hk (hand size), behind: true (arm behind the body) }] }
//   ONE HEAD  FD.deadHead(o) -> { back (hair, far ear), front, at }     same head keys + close: true (full detail; by itself from k 330 on), wide 1, drip: false.   FD.arm(o), FD.floatBall(x, y, r, w, t), FD.fogBand(t, y, h, a).
//   k = crown to chin with the jaw fully down; shut it is 0.8 k.   FD.shells() once + shells: sy for many heads (their barnacles share one drawing; put sy.defs first).   FD.tight(svg) rounds a figure to quarter pixels (a third lighter).
//   Weight: ring 390 KB | crowd 3 rows 110-195 | wall 205 | scoopers 245 | faceUp 105 | bust k 170 with two arms 35 | close head 72.
//   Proof: node fy-dead-proof.mjs heads | busts | full | frame | crowd | crowd2 | views | motion.   Gates: storyboards/series/legend/ladle/proof/D-board.mjs
// ====================================================================
export * from "./fy-dead-head.mjs";
export * from "./fy-dead-body.mjs";
export * from "./fy-dead-crowd.mjs";
