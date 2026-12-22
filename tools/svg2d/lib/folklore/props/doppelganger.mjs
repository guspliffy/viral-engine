// Prop shelf entries for THE DOPPELGAENGER (S2, 21 Dec 2026): dg-spoon, dg-bowl, dg-bread, dg-knife, dg-jug, dg-basket, dg-matchbox, dg-match, dg-candle, dg-shoe. The drawings live in ../../legend-dg-props.mjs (read ITS header for every key).
// ============================== USAGE ==============================
//   index.mjs spreads DG into PROPS: prop("dg-jug") ... as every shelf prop (index.mjs header). draw({ x, y, k, rot, t, ...keys }, { mood }):  x, y = screen px of the prop's ORIGIN (its hold point unless `what` says otherwise), k = px per CM, rot = deg clockwise.
//   o.mood (4 | 3 | 2 | 1 | 0 | "match") calls LD.mood for a prop drawn outside the film's own frame loop; leave it out inside the film (the board set the mood). LD.resetIds() is the caller's, once per svg document.
//   hold(k, st) -> the spec holdProp wants: grip [0, 0] = the origin, rot0 = st.rot. The film's puppets use CAST/dg-hands.mjs (handAt "hold" ang 90 round a vertical handle, "pinch" for the match): grip points from DP.<kind>().at.grip.
import * as LD from "../../legend-dg-look.mjs";
import * as DP from "../../legend-dg-props.mjs";

const entry = (kind, what, tags, keys, anchor = "centre") => ({
  id: `dg-${kind}`, kind, video: "doppelganger", what, tags: [...tags, "germany", "black-forest", "1900", "farmhouse"], keys, size: DP.SIZE[kind] ?? { len: 4, w: 4 }, look: LD, anchor,
  draw(st = {}, o = {}) { if (o.mood != null) LD.mood(o.mood); return DP.draw(kind, { ...st, ang: st.rot ?? st.ang ?? 0 }).svg; },
  hold: (k, st = {}) => ({ id: `dg-${kind}`, grip: [0, 0], k, turn: false, rot0: st.rot ?? 0, draw: (x, y, rot) => DP.draw(kind, { ...st, x, y, k, ang: rot }).svg }),
});
export const DG = [
  entry("spoon", "carved wooden spoon 17 cm with a heart on the handle; origin = the grip (middle of the handle), bowl down", ["spoon", "wood", "table", "eating"], []),
  entry("bowl", "folk bowl 14 x 5.8 cm, cream, red zigzag band and hearts; origin = base centre; fill 0..1 porridge; at.handL / handR on the rim", ["bowl", "folk", "table", "eating", "china"], ["fill", "tilt"], "base"),
  entry("bread", "round loaf 21 x 9 cm on a trencher, three slashes; st.cut 0..1 = the knife goes through and the slice falls (knife false: loaf alone); origin = the loaf's base centre; at.knifeGrip = where the hand goes", ["bread", "knife", "table", "food", "cut"], ["cut", "knife", "board"], "base"),
  entry("knife", "table knife 21 cm, horn handle, blade down; origin = the grip", ["knife", "steel", "table", "cut"], []),
  entry("jug", "blue milk jug 22 cm with folk hearts and flowers; st.pour 0..1 tips it up to 60 deg about the grip and the milk falls from the spout (st.to = screen y it hits); origin = the handle grip", ["jug", "milk", "pour", "folk", "table", "blue"], ["pour", "to"]),
  entry("basket", "wicker log basket 27 x 29 cm with five split logs, 42 cm in all, side loops for carrying; st.snow 0..1 caps the logs; origin = base centre; at.handL / handR", ["basket", "logs", "wood", "firewood", "snow", "yard"], ["snow", "logs"], "base"),
  entry("matchbox", "matchbox 5.4 x 3.6 cm, cream with a red band and fir trees; st.open 0..1 slides the tray out with six heads; origin = centre", ["matchbox", "match", "light", "fire"], ["open"]),
  entry("match", "a wooden match 4.4 cm, upright; st.lit 0..1 = flame, st.burn 0..1 = char; origin = middle of the stick; pinch it", ["match", "flame", "light", "fire", "wood"], ["lit", "burn", "t"]),
  entry("candle", "brass candlestick: ring handle, dish with punched flowers, red candle 12 cm that burns down (st.burn); st.lit 0..1 flame, st.wind leans it; origin = the middle of the ring", ["candle", "flame", "light", "brass", "fire"], ["lit", "burn", "t", "wind"]),
  entry("shoe", "a child's leather ankle boot 18 cm, laces, stitched toe cap; st.snow 0..1 crust on toe and welt; st.hang 1 = lifted 2.9 cm (the double's boots); origin = centre of the sole", ["shoe", "boot", "snow", "child", "leather", "door"], ["snow", "hang"], "base"),
];
