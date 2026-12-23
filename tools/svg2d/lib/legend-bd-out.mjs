// Only in the mirror: THE STREETS, THE TREE, THE SHOE, THE CURTAIN OF ROOTS. A5 (Opus 5.6), 23 Dec 2026. Colours = legend-bd-look.mjs, numbers = legend-bd-plan.mjs, taxi = legend-bd-car.mjs.
// ============================== USAGE ==============================
//   import * as OUT from "./legend-bd-out.mjs";      BD.resetIds(); BD.mood(OUT.MOOD[view]) FIRST;  const V = OUT.outside(view, t, o);
//   draw: V.back -> people behind -> V.mid -> people -> V.front -> hands -> V.light -> BD.grade() BD.vignette() BD.grain()      V.at(name) -> { x, y, k?, ... }      V.glass = { name: closed points }
//   t = second of the shot (rain, roots, water run in it). Shared o: rain 0..1 (default per view), wind -1..1, flash 0..1 (lightning), stops (rain hangs: [[from, to]]), skip (faceBoxes for the rain), rainOn false = none.
//   Behind A4's windscreen (his view out; full frame, horizon y 930; use V.back + V.mid + V.light, the glass and its drops are A4's):
//     OUT_FLOOD (4a) o.turn 0..1: the jeepney turns away, its red tail lights swing.          OUT_TURN (4b) o.turn 0..1: the whole picture swings from the flood into the dark road (whip; linear in).
//     OUT_ROAD (7) o.drive (units/s, .0 stands, 1 normal) or o.way (units travelled, for braking), flash: the giant tree far ahead stands out.   OUT_TREE (18) o.near 0..1 (comes nearer and stops; linear in), brake 0..1 (red-less nose dip of the light), flash.
//     RACE_BEAM (23c) mood past; o.drive (default 2.6). at("dress") = where the white dress stands in the beam, + h.      WRECK (8) o.pass 0..1: he drives past it, his two lights slide over it.
//   NOSE (3, 21) the taxi from in front. o.car = options of CAR.taxiFront. at: "head" (+ k), "mirror" (+ w), "lampL", "lampR". V.clip(svg) keeps him behind the windscreen. Him + mirror go between back and mid.     RACE_FRONT (23a) the same, past, both yellow; o.come 0..1 = it races at us.
//   PAST_BEHIND (24) what his mirror sees that night: o.away 0..1 (linear: the road falls away). at("figure") = { x, y (her soles), k }. Fills BP.VIEWS.MIRROR.glass and more; clip it with your glass.
//   SHOE (22) o.beam 0..1, o.car. at: "head" + k, "dentHand", "shoe". him between back and mid, or after mid.       REVEAL (25) o.part 0..1 (the curtain opens in the middle by itself; linear in), at("gap") = { x, y, k }: her half goes between back and mid; V.glass.gap = the opening (clip her with it).
//   POV (26) at: "cake" + k, "phone" + w: between back and mid.      TURN (27) deep soft dark; rain hangs, every drop yellow.      HAND (28) o.warm 0..1, ground y 1690.      DOOR (29) o.car: { backDoor 1 -> 0 }.
//   OUT.shoe({ x, y (middle of the sole), w (length), lit 0..1, wet, roots true, t }) -> svg      OUT.tree(...), OUT.curtain(...), OUT.roadSet(...) = the pieces, headers at the functions.
export const TODO = true;
