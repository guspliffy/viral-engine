// Folklore stock cast: the TALL WOMAN (legend/kuchisake DESIGN.md section 1, 10 Dec 2026); person file for stock.mjs on the woman's contract.
// The stock woman stretched to 1.95 m: SAME head, face, mittens, hair, garments and palettes (woman.mjs), only the body is long (x1.22 limbs).
// Use through stock.mjs only:  const her = makeStock("tall", { owner: "her", head, hair, face, garment, palette, colours });
// Size: H 7.8 hh (k = px per head height; at k 90 she stands 702 px; the woman 576, so 1.22 x). Origin = at.{x,y}, the floor point under the pelvis.
//   head centre 7.3, neck 6.58, shoulder 6.4, hip 4.05, knee 2.2, ankle 0.28 (hh above the floor); shoulders 0.54 / hips 0.34 half width;
//   upper arm 1.5, forearm 1.38, hand 0.72 (fingertips 0.68 down the thigh); arm 0.22, leg 0.30, neck 0.20 wide; foot 0.90. No hunch.
// Slots, colour keys and hands: exactly the woman's (woman.mjs header): head oval | heart | square, hair bun | scarf | bob,
//   face mark | crowsfeet | lips, garment blouse | dress | coat, palette teal | plum | rust.
// Actions: actions.mjs keys its timings by person.kind and has none for "tall": give it the woman's with
//   const A = actor({ ...her, kind: "woman" }, { dir });   // draw with the person itself: drawStock(her, pose, at)
//   Proven on these proportions so far: the rest stand (Kuchisake proof line-up) and the kit kneel; every other action needs its gate run first.
// Reach (hh): standing hand hangs to 3.37 above the floor; overhead reach 9.3; a child (H 4.4) reaches her hip.
import WOMAN from "./woman.mjs";

export const prop = { H: 7.8, head: 7.3, neck: 6.58, shoulder: 6.4, hip: 4.05, knee: 2.2, ankle: 0.28, sw: 0.54, hw: 0.34, ua: 1.5, fa: 1.38, hand: 0.72,
  foot: 0.90, armW: 0.22, legW: 0.30, neckW: 0.20, hunch: 0 };

export default { ...WOMAN, prop };
