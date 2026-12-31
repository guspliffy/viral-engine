// Prop shelf: KUNTILANAK (Indonesia): comb, tin, loop cloth, oil lamp and the things of a stilt-house home. Give-back 21 Dec 2026 (R1); drawings in tools/svg2d/lib/legend-kun-props.mjs.
// ============================== USAGE ==============================
//   import { KUN } from "./kuntilanak.mjs";  same entry shape as index.mjs: { id "kun-<kind>", what, tags, keys, size, anchor, draw({ x, y, k, rot, t, ...keys }, { threat }), hold(k, st) }.
//   o.threat: 0..0.3 calm lamp, ..0.85 dread, above = moonlight; leave it out inside a video that set KU.mood itself.
import * as KU from "../../legend-kun-look.mjs";
import * as KX from "../../legend-kun-props.mjs";
const kun = (kind, what, tags, keys, size, anchor = "base", dflt = {}) => ({
  id: `kun-${kind}`, kind, video: "kuntilanak", what, tags: [...tags, "indonesia", "southeast asia"], keys, size, look: KU, anchor,
  draw(st = {}, o = {}) { if (o.threat != null) KU.mood(o.threat < 0.3 ? "calm" : o.threat < 0.85 ? "dread" : "moon"); return KX[kind]({ ...dflt, ...st, ang: st.ang ?? st.rot ?? 0 }).svg; },
  hold: (k, st = {}) => ({ id: `kun-${kind}`, grip: [0, 0], k, turn: st.turn ?? true, rot0: st.rot ?? 0, draw: (x, y, rot) => KX[kind]({ ...dflt, ...st, x, y, k, ang: rot }).svg }),
});
export const KUN = [
  kun("comb", "dark wooden comb with a handle, 14 teeth and a carved frangipani, 17 cm; grip = middle of the handle, blade up, teeth to the right (st.flip: left)", ["comb", "hair", "wood", "hand"], ["flip"], { len: 17, w: 6, hero: 48 }, "centre"),
  kun("tin", "round faded-red tin with a cream flower band, 20 cm; st.open 0..1 lifts and tips the lid, st.tilt = how far we look down (0..0.9); origin = base centre", ["tin", "box", "red", "lid"], ["open", "tilt", "empty"], { len: 12, w: 20, hero: 21 }),
  kun("cloth", "indigo cloth with three stitched loops (big empty, small empty, big with an iron nail), 34 x 15 cm; st.unfold 0..1, st.nail null = taken; origin = its middle", ["cloth", "indigo", "nail", "loops", "fabric"], ["unfold", "nail", "nailU"], { len: 15, w: 34, hero: 29 }, "centre"),
  kun("lamp", "brass oil lamp with punched flowers and a glass chimney, 44 cm; st.lit 0..1, st.dip, st.wind; origin = foot", ["lamp", "oil", "flame", "light", "fire", "brass"], ["lit", "dip", "wind"], { len: 44, w: 18, hero: 19 }),
  kun("cup", "low china bowl with 0..3 frangipani (st.n), 9 cm; origin = base", ["bowl", "cup", "flower", "frangipani"], ["n", "wilt"], { len: 9, w: 9, hero: 38 }),
  kun("flower", "one frangipani blossom, 4.4 cm, st.wilt 0..1 browns its edges; origin = centre", ["flower", "frangipani", "blossom"], ["wilt", "r"], { len: 4.4, w: 4.4, hero: 70 }, "centre"),
  kun("hat", "Papa's plaited palm hat hung on a wall, brim 38 cm; origin = the peg", ["hat", "palm", "wall"], [], { len: 33, w: 38 }, "top"),
  kun("stove", "clay bucket stove with an ember mouth, the kettle on top (st.kettle false: alone), st.ember 0..1; origin = base", ["stove", "clay", "ember", "fire", "kitchen", "kettle"], ["ember", "kettle"], { len: 45, w: 31 }),
  kun("kettle", "small iron kettle with a rattan handle; origin = base", ["kettle", "iron", "kitchen"], [], { len: 20, w: 25 }),
  kun("jar", "lidded clay water jar with a zigzag band, 48 cm; origin = base", ["jar", "water", "clay"], [], { len: 48, w: 39 }),
  kun("doll", "little wooden doll with thread plaits, 17 cm; origin = base", ["doll", "toy", "wood", "child"], [], { len: 17, w: 10, hero: 34 }),
  kun("batik", "two folded lengths of batik, 22 cm; origin = base", ["cloth", "batik", "fabric", "folded"], [], { len: 7, w: 23 }),
  kun("basket", "small lidded cane basket, 22 cm; origin = base", ["basket", "cane", "box"], [], { len: 14, w: 22 }),
];
