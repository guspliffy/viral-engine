// Legend "Kishi": the three villagers as STOCK persons (storyboards/series/legend/kishi/design/DESIGN.md section 3; no new body, no redraw).
//   import * as KP from "./legend-kishi-people.mjs";   const g = KP.girl(), s = KP.sister(), n = KP.grandma();   // makeStock persons
//   draw with drawStock(person, pose, at) + actor(person).walk() / play() from folklore/stock unchanged. Owners: "girl" | "sister" | "grandma"
//   (pass { owner } to rename). All three are barefoot except grandma's shoe tips (stock shoe #5a3d2e): shoe = skin, shoeS / sole = skinS.
//   Girl story marks (key look, FABLE-CHECK 9): KP.girl({ wrap: "on" | "lifted" | "torn", beads: "worn" | "none" }) sets the start state; the board
//   switches per frame with pose.wrap / pose.beads (drawStock(g, { ...pose, wrap: "torn", beads: "none" }, at)). wrap = the hip tail of the sash
//   (teal 0.34 x 1.7 hh from the left-hip knot; lifted = 20 deg out; torn = a 0.2 stub with 3 jagged points); beads = 13 on a string at the neck base.
//   Sash teal #216b6c, no gold tails (headwrap = her only gold), cream skirt band with teal diamonds. The design look has none of these.
//   KP.girl({ look: "key" | "design" })  key (default) = the key image I1: gold headwrap (scarf), white blouse, teal skirt, gold sash;
//                                         design = DESIGN table 3: bun, long gold dress, wine sash.
//   KP.sister()  = child, round head, braids, toothgap, nightshirt, mustard tunic #e0a436 / #b47f26, accent + 0.08 hem band #b5432e.   KP.grandma() = elder, round, scarf, lines, blanket, indigo.
//   KP.SKIN = { girl, sister, grandma } -> { skin, skinS, nose } for a prop or a set that must match.
// Colour keys added to the stock (draw.mjs faceSvg): nose (nose line, default #c48a74), blush (cheek, default #f08a96 at 45 %, a given key at 40 %).
// The props builder draws the loose rolling beads (legend-kishi-props.mjs).
import { makeStock } from "./folklore/stock/stock.mjs";

export const SKIN = {
  girl: { skin: "#9a6844", skinS: "#7c5134", nose: "#6e4630" },
  sister: { skin: "#a5714b", skinS: "#855839", nose: "#774d33" },
  grandma: { skin: "#8a5c40", skinS: "#6e4732", nose: "#62402c" },
};
const bare = (s) => ({ ...s, shoe: s.skin, shoeS: s.skinS, sole: s.skinS });
const BLUSH = "#c2553f", MOUTH = "#5a2030";

export function girl(o = {}) {
  const S = SKIN.girl, design = o.look === "design";
  const common = { ...bare(S), blush: BLUSH, mouth: MOUTH, hair: "#1a1420", hairS: "#100c16", sheen: "#3d3350" };
  const colours = design
    ? { ...common, main: "#e0a436", mainS: "#b47f26", sash: "#b5432e", sashS: "#8a3220" }
    : { ...common, main: "#2f8f8a", mainS: "#216b6c", blouse: "#f4f2ec", blouseS: "#d6d0c4", sash: "#216b6c", sashS: "#18504f", noTails: "1", skirtBand: "#e8dcc0", bandMark: "#216b6c", cream: "#e8dcc0", wrap: o.wrap ?? "on", beads: o.beads ?? "worn", scarf: "#e0a436", scarfS: "#b47f26" };
  return makeStock("woman", { owner: o.owner ?? "girl", head: "heart", hair: design ? "bun" : "scarf", face: "mark", garment: design ? "dress" : "blouse",
    palette: "teal", colours: { ...colours, ...(o.colours ?? {}) } });
}

export function sister(o = {}) {
  const S = SKIN.sister;
  return makeStock("child", { owner: o.owner ?? "sister", head: "round", hair: "braids", face: "toothgap", garment: "nightshirt", palette: "teal",
    colours: { ...bare(S), blush: BLUSH, mouth: MOUTH, hair: "#1a1420", hairS: "#100c16", sheen: "#3d3350", top: "#e0a436", topS: "#b47f26", accent: "#b5432e", hemBand: "#b5432e", ...(o.colours ?? {}) } });
}

export function grandma(o = {}) {
  const S = SKIN.grandma;
  return makeStock("elder", { owner: o.owner ?? "grandma", head: "round", hair: "scarf", face: "lines", garment: "blanket", palette: "indigo",
    colours: { skin: S.skin, skinS: S.skinS, nose: S.nose, blush: BLUSH, mouth: "#4a1a26", hair: "#e9e4da", hairS: "#c9c1b3", brow: "#d9d2c4",
      top: "#2b2f6b", topS: "#20234f", shawl: "#363a7d", blanket: "#b5532e", blanketS: "#8a3a20", lining: "#f2a93b", ribbon: "#b5432e", ribbonS: "#8a3220",
      shoe: "#5a3d2e", ...(o.colours ?? {}) } });
}
