// Prop shelf: THE WIFE WHO NEVER EATS (Futakuchi-onna, Japan): money box, coins, big tub, rice barrel, bowl, fish, board, knife, pot. Give-back 22 Dec 2026 (R1); drawings in tools/svg2d/lib/legend-tm-props.mjs.
// ============================== USAGE ==============================
//   import { TMX } from "./two-mouths.mjs";  same entry shape as index.mjs: { id "tm-<kind>", what, tags, keys, size, anchor, draw({ x, y, k, rot, t, ...keys }, { threat }), hold(k, st) }.
//   o.threat: 0..0.5 hearth cosy, ..0.8 cold, above = embers; leave it out inside a video that set TM.mood itself.
import * as TM from "../../legend-tm-look.mjs";
import * as TX from "../../legend-tm-props.mjs";
const tm = (kind, what, tags, keys, size, anchor = "base", dflt = {}, fn = kind) => ({
  id: `tm-${kind.toLowerCase()}`, kind, video: "two-mouths", what, tags: [...tags, "japan", "east asia"], keys, size, look: TM, anchor,
  draw(st = {}, o = {}) { if (o.threat != null) TM.mood(o.threat < 0.5 ? "cosy" : o.threat < 0.8 ? "cold" : "embers"); return TX[fn]({ ...dflt, ...st, ang: st.ang ?? st.rot ?? 0 }).svg; },
  hold: (k, st = {}) => ({ id: `tm-${kind.toLowerCase()}`, grip: [0, 0], k, turn: st.turn ?? true, rot0: st.rot ?? 0, draw: (x, y, rot) => TX[fn]({ ...dflt, ...st, turn: dflt.turn ?? 0, x, y, k, ang: rot }).svg }),
});
export const TMX = [
  tm("box", "dark wooden money box with iron corners and a coin slot, 17 x 11 x 11 cm; st.bitten 0..1: cracks, then a mouthful is gone and coins run out", ["box", "money", "coins", "wood", "iron", "savings"], ["bitten", "turn", "tilt"], { len: 11, w: 17, hero: 38 }, "base", { turn: 28 }),
  tm("coin", "copper coin with a square hole, 2.8 cm; st.tilt 1 = face on, .35 = lying", ["coin", "money", "copper"], ["tilt"], { len: 2.8, w: 2.8, hero: 120 }, "centre"),
  tm("heap", "a heap of st.n coins, 11 cm", ["coins", "money", "heap"], ["n", "w"], { len: 5, w: 11, hero: 46 }),
  tm("tub", "huge open wooden tub with bamboo hoops, 124 x 80 cm (st.D, st.H); TX.tub gives back and front so people sit in it; st.tilt 1 = from above", ["tub", "wood", "barrel", "bath", "hoops"], ["D", "H", "tilt"], { len: 80, w: 124, hero: 7 }),
  tm("tubFace", "the same tub lying on its side against a wall, bottom boards and rope-bound rim to us", ["tub", "wood", "wall", "round"], ["D"], { len: 124, w: 124, hero: 7 }),
  tm("barrel", "rice barrel, 34 cm; st.full 1 (heaped) .. 0 (three grains), st.lid \"off\" | \"on\" | null, st.scrape, st.tilt .62 shows the bottom", ["barrel", "rice", "wood", "food", "empty"], ["full", "lid", "scrape", "tilt"], { len: 34, w: 34, hero: 20 }),
  tm("bowl", "wooden rice bowl with gold flowers, 14 cm, heaped rice (st.full 0..1); origin = its foot", ["bowl", "rice", "food", "dinner"], ["full", "R"], { len: 11, w: 14, hero: 36 }),
  tm("riceBall", "a ball of rice, 9 cm; st.bite 0..1", ["rice", "food", "ball"], ["bite", "r"], { len: 9, w: 9, hero: 34 }, "centre"),
  tm("chopsticks", "a pair of chopsticks, 23 cm; st.open 0..1, st.grain 1 = one grain at the tips; origin = the fingers", ["chopsticks", "food", "hand"], ["open", "grain"], { len: 23, w: 2, hero: 24 }, "centre"),
  tm("fish", "one dried fish on its string, 19 cm; origin = the string's top", ["fish", "dried", "food", "string"], ["L"], { len: 23, w: 5, hero: 42 }, "top"),
  tm("fishRow", "st.n dried fish on a bamboo pole; st.skip leaves one out", ["fish", "dried", "food", "pole", "kitchen"], ["n", "skip", "t"], { len: 24, w: 21, hero: 26 }, "top"),
  tm("board", "chopping board as long as a man, 146 x 21 cm, on two feet", ["board", "chopping", "kitchen", "wood"], ["len", "w", "turn", "tilt"], { len: 8, w: 146, hero: 7 }),
  tm("knife", "kitchen knife, 31 cm; origin = the grip, blade to the right with its edge down (st.flip: left)", ["knife", "kitchen", "blade", "steel", "hand"], ["flip"], { len: 7, w: 32, hero: 28 }, "centre"),
  tm("pot", "black iron pot with gold flowers, lid and bail, 22 cm (st.lid false = open)", ["pot", "iron", "kitchen", "hearth"], ["lid", "glow"], { len: 23, w: 22, hero: 28 }),
  tm("tray", "wooden tray, 34 x 24 cm", ["tray", "wood", "dinner"], ["turn", "tilt"], { len: 8, w: 34, hero: 26 }),
  tm("strawLid", "woven straw lid, 34 cm", ["lid", "straw", "basket", "hat"], ["R"], { len: 9, w: 36, hero: 16 }),
];
