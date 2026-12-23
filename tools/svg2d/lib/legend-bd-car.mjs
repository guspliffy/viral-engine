// Only in the mirror: THE TAXI FROM OUTSIDE (front, side, his open door) and the WRECK. A5 (Opus 5.6), 23 Dec 2026. Colours = legend-bd-look.mjs, numbers = legend-bd-plan.mjs.
// ============================== USAGE ==============================
//   import * as CAR from "./legend-bd-car.mjs";      BD.resetIds(); BD.mood(...) FIRST. Most scenes never call this file: outside(view, t, o) of legend-bd-out.mjs draws the car for them and passes o.car through.
//   const T = CAR.taxiFront({ x: 540, y: 1600 (ground), w: 940 (over the bumper), t, left: "yellow", right: "white" | "dead" | "yellow", lightL 0..1, lightR 0..1, dent 0..1, driverDoor 0..1, inside 0..1 (dim light in the car),
//                             wipe 0..1 (BP.WIPE(t).a), wet 0..1, sign 0..1 (roof sign, blank), bounce (px down), roll (deg), flash 0..1 })
//     draw: T.back -> him, the mirror (heads clipped by T.clip(svg)) -> T.front -> T.light (screen blend: lamps, sign)
//     T.at(name) -> [x, y]: "head" (+ T.k px per hh) "mirror" "lampL" "lampR" "dentHand" (his palm on the dent) "sign" "plate" "door"
//     dent is LINEAR in: the four jerks are inside (at .04, .28, .52, .76), flakes, glass and the ring fall by themselves; give the 0 -> 1 about 1.8 s. At 1 it is the front of key I7.
//     our LEFT lamp = old: ribbed yellow glass, deep chrome ring. our RIGHT lamp = new: clean white, flat thin black ring. right: "yellow" = the past, both old.
//   CAR.taxiSide({ x (middle), y (ground), w (length), t, face: 1 (nose to the right) | -1, backDoor 0..1, driverDoor 0..1 (the front door on OUR side), inside 0..1 warm, sign, bounce, tail 0..1, lampL 0..1 }) -> { back, front, light, at("backDoor" | "frontDoor" | "nose" | "tail" | "seat") }
//     draw: back (inside seen through the windows) -> people -> front. backDoor swings towards us with true perspective; 0 = shut flush.
//   CAR.taxiOpen({ t, inside 0..1 }) -> { back, front, light, at("cake" + k | "phone" + w | "seat" | "wheel") }   POV (26): his open door. back -> cake at at("cake"), phone at at("phone") -> front.
//   CAR.wreck({ x, y, w, t, lx (screen x of the two sliding light spots, or null), grow 0..1 }) -> { back, front, light }
//   CAR.lampBeam({ from: [x, y, r], to: [x, y], w (half width at the end), a 0..1, col, t, rain 0..1 }) -> svg (screen blend, hand-cut soft cone, lit drops in it)
//   CAR.wetGlow({ x, y, w, h, a, col, t }) -> svg   the broken reflection of a lamp on the wet road
//   K = the painter's kit of A5 (form, root, ink, clip ...), for legend-bd-out.mjs.
export const TODO = true;
