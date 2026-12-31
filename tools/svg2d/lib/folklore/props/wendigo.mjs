// Prop shelf: THE WENDIGO (a trapper's cabin, north woods, about 1930): turned bowl, iron pot, tallow candles, wooden spoon, work knife, tin, cup, plain wool, snowshoe, trap, a lump of lake ice. Give-back 22 Dec 2026 (D2); drawings in tools/svg2d/lib/legend-wen-props.mjs.
// ============================== USAGE ==============================
//   import { WEN } from "./wendigo.mjs";  same entry shape as index.mjs: { id "wen-<kind>", what, tags, keys, size, anchor, draw({ x, y, k, rot, t, ...keys }, { threat, dawn }), hold(k, st) }.
//   o.threat: below 0.6 candle light, above = moonlight; o.dawn > 0.5 = morning; leave both out inside a video that set WL.mood itself.
import * as WL from "../../legend-wen-look.mjs";
import * as WX from "../../legend-wen-props.mjs";
const wen = (kind, what, tags, keys, size, anchor = "base", dflt = {}) => ({
  id: `wen-${kind}`, kind, video: "wendigo", what, tags: [...tags, "cabin", "1930s", "north"], keys, size, look: WL, anchor,
  draw(st = {}, o = {}) { if (o.threat != null || o.dawn != null) WL.mood((o.dawn ?? 0) > 0.5 ? "morning" : (o.threat ?? 0) < 0.6 ? "candle" : "moon"); return WX[kind]({ ...dflt, ...st, ang: st.ang ?? st.rot ?? 0 }).svg; },
  hold: (k, st = {}) => ({ id: `wen-${kind}`, grip: [0, 0], k, turn: st.turn ?? true, rot0: st.rot ?? 0, draw: (x, y, rot) => WX[kind]({ ...dflt, ...st, x, y, k, ang: rot }).svg }),
});
export const WEN = [
  wen("bowl", "plain turned wooden bowl, 16 cm, water with one bean; st.growl 0..1 sends three rings over it, st.tilt = how far we look down, st.fill 0 = empty; origin = base centre", ["bowl", "wood", "water", "food", "table", "rings"], ["tilt", "fill", "bean", "growl", "rings", "in", "light", "shadow"], { len: 9, w: 16, hero: 47.5 }),
  wen("pot", "black iron pot, 26 cm, two ears; st.lid 0..1, st.in broth | fat, st.steam, st.clean, st.blanket = wrapped in grey wool, tips with ang; origin = base centre", ["pot", "iron", "kitchen", "steam", "food"], ["tilt", "lid", "in", "full", "steam", "clean", "blanket", "ears", "shadow"], { len: 23, w: 32, hero: 16 }),
  wen("potTop", "the iron pot seen from above: golden fat, floating wicks (st.wicks 0..5), a candle melting in it (st.melt 0..1); origin = centre", ["pot", "iron", "above", "fat", "wick"], ["fat", "wicks", "melt"], { len: 26, w: 33, hero: 30 }, "centre"),
  wen("candle", "tallow candle with drips on an iron saucer; st.len long | short | stump, st.lit, st.duck (draught), st.smoke; origin = saucer base", ["candle", "flame", "light", "fire", "tallow"], ["len", "lit", "duck", "wind", "saucer", "halo", "smoke"], { len: 20, w: 11, hero: 15 }),
  wen("spoon", "wooden spoon 17 cm, bowl to the left; grip = the handle", ["spoon", "wood", "food", "hand"], ["full"], { len: 3, w: 17, hero: 18 }, "centre"),
  wen("knife", "plain work knife 22 cm, wooden handle, blade to the right; grip = the handle", ["knife", "tool", "hand"], [], { len: 3, w: 22, hero: 16 }, "centre"),
  wen("cup", "blue enamel mug, 8 cm; origin = base", ["cup", "mug", "enamel"], ["tilt"], { len: 9, w: 11 }),
  wen("lardTin", "round lard tin with a red band, no lettering, 12 cm; st.open 0..1 lifts the lid, st.side = lying empty; origin = base", ["tin", "box", "food", "kitchen"], ["open", "side", "tilt"], { len: 13, w: 12 }),
  wen("blanket", "folded grey wool blanket, 60 cm; origin = base", ["blanket", "wool", "cloth", "folded"], ["w", "h"], { len: 9, w: 62 }),
  wen("pillow", "plain pillow 46 cm, st.dent; origin = base", ["pillow", "bed", "cloth"], ["w", "dent"], { len: 17, w: 48 }),
  wen("snowshoe", "bent-wood snowshoe with plain cords, 75 cm; origin = the nail", ["snowshoe", "winter", "wall", "hang"], [], { len: 75, w: 23 }, "top"),
  wen("trap", "small shut iron trap on a chain, smooth jaws; origin = the nail", ["trap", "iron", "wall", "hang"], [], { len: 21, w: 19 }, "top"),
  wen("iceHeart", "fist-size lump of dull lake ice, cracks, bubbles, something round inside; st.steam, st.rock; origin = where it rests", ["ice", "heart", "lump", "winter", "cold"], ["steam", "rock"], { len: 9, w: 10, hero: 46 }),
];
