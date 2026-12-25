// Lock it twice: THE WOLF THAT IS NICO, without a ribbon (25 Dec 2026, Opus 5.6). The old wolf (lb-wolf.mjs) + what this film needs. One entry for every picture of it.
// ============================== USAGE ==============================
//   import { wolf2, stripe, bandCloth, bandOn } from "./folklore/cast/l2-wolf.mjs";   LB.mood() first; screen px everywhere
//   wolf2(pose, st) -> { back, front, claws (draw LAST, over the people), at }.   st.t = seconds; every number below has a default from L2.VIEWS
//   stripe / bandCloth / bandOn: header of l2-wolf-cloth.mjs
//   passed through, unchanged (header of lb-wolf.mjs): "head" "under" "far" "passBack" "clawsEdge" "feetShadow"
//   "hand"      13b, 14b (HOLD): as the old "hand" (x, y wrist, k, u 0..1, close 0..1, around, tremble), + cuff 0..1 (0 = the sleeve covers the stripe, 1 = pushed back, the stripe is free; default 1). No ribbon, no tight. The boy = the house boy (M.skin)
//               order: mamaHands.under, back, mamaHands.over, front.     at.stripe, at.cuff [x, y] (the edge of the cuff, for her thumb)
//   "unfold"    15 (RUN): as the old "unfold" (u 0..6 from unfoldU(t, x.cues.unfold)), + hold: [x, y] = the wrist px of her held arm (default [742, 905]), holdAxis (deg along her arm, default -49). back + front into house("RUN", { inside }), then Mama, then claws = the three claws over her wrist
//   "over"      16a (OVER): as the old "over", + sleeve: [x, y] = where the claws hold her sleeve (default [935, 1470]), squeeze 0..1. back + front = the room, H.mid, edge (its arm), Mama, claws (three claws over her sleeve + its hair on her shawl)
//   "grip"      16b (GRIP): { open: [a, b] 0..1 (first claw = the left one, second = the right one; the middle one stays), band 0..1 (the black band hangs from it; 0 = not there yet, the caller draws bandOn on the sleeve), swing (deg), x, y, k }     back, then her arm, then front.   at.band [x, y], at.tips
//   "yard"      17a, 17b (YARD): { u 0..1 (comes into the door out of the dark), push 0..1 (shoulders into the frame), step 0..1 (LINEAR over the stride: .0 - .45 the foreleg flies, .45 it stands, .35 - 1 body and head glide after; 1.2 - 1.5 s is a good length, put step .45 on x.cues.strideDown), body 0..1 LINEAR (body, head and the other arm on a clock of their own; without it they follow step), door [x0, y0, x1, y1], foot [x, y] }
//               back = the body, clipped to the door while it is in it (over the house, after the frame), front = arms, head; shadow = its flat shadow on the ground (multiply; draw it over the ground, before back).   at.foot [x, y] (where it comes down), at.landed (step value .45), at.eyeL, at.eyeR
//   "eyesNear"  18 (KEYMISS): { u 0..1 (.0 - .16 two points, .4 - .8 the face comes out), from, to: { x, y, k } (default from 838, 775, 60: at L2's 700, 900 Bruno's head hides them; to 775, 470, 330) }     front, behind Bruno and Mama, over the yard
//   "feel"      20a (GAPIN): { reach 0..1 (0 = not there), x 0..1 (left to right, the claws step by themselves), drag 0..1 (ramp it to 1 in .3 s, then take reach back to 0: they slide out flat) }     front over the straw; clipped at the door's edge.   at.tips
//   "lamp"      23c (LANT): { grip: [x, y] = the top of the lantern's wire (PR.lantern().at.grip), swing }     back, lantern, front.
//   "muffle"    23d (CRACK): { hole = inn("CRACK").at("hole"), u [top, middle, low] 0..1 (slide in), close 0..1 (lie down over his mouth) }     front, over the boy and the set's front
//   lampShadow({ x, y, k, t, a })   24 (LASTK): flat svg shadow of three claws on planks
import * as LB from "../../legend-lb-look.mjs"; import * as L2 from "../../legend-l2-plan.mjs";
import { wolf } from "./lb-wolf.mjs"; import { bandCloth } from "./l2-wolf-cloth.mjs"; import { hand } from "./l2-wolf-hand.mjs"; import { unfold, over } from "./l2-wolf-old.mjs"; import { holdHand } from "./l2-wolf-limb.mjs"; import { yard, eyesNear } from "./l2-wolf-yard.mjs"; import { feel, lamp, muffle } from "./l2-wolf-near.mjs";
export { lampShadow } from "./l2-wolf-near.mjs"; export { unfoldU, eyeBall } from "./lb-wolf.mjs"; export { stripe, bandCloth, bandOn } from "./l2-wolf-cloth.mjs";
const V = L2.VIEWS;
// ---- 16b: three claws round a sleeve. The first (left) opens, the second (right) opens, the middle one stays, and keeps the band
function grip(o) {
  const c = V.GRIP.claws, { x = c.x, y = c.y, k = c.k, t = 0, band = 0, swing = 0, w = 210 * k / 520 } = o, [a = 0, b = 0] = o.open ?? [], u = LB.clamp(band);
  const h = holdHand({ at: [x - 12, y + 14], axis: o.axis ?? -12.6, k, open: [a, b, 0], t, warm: .8, dark: .06, elbow: o.elbow, squeeze: o.squeeze ?? 0, between: (p) => u > 0 ? bandCloth({ x: p[0], y: p[1], w: .34 * w, ang: 12, swing, t, len: 4.1 * (.45 + .55 * u) }).svg : "" });      // the claw goes through the band: cloth behind it, tip in front
  return { back: h.back, front: h.front, at: { band: h.at.hook, tips: h.at.tips, wrist: h.at.wrist } };
}
const POSES = { hand, unfold, over, grip, yard, eyesNear, feel, lamp, muffle };
export function wolf2(pose, st = {}) { return POSES[pose] ? { back: "", front: "", claws: "", ...POSES[pose]({ t: 0, ...st }) } : wolf(pose, st); }
