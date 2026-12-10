// Legend "Kishi": the three villagers as STOCK persons (storyboards/series/legend/kishi/design/DESIGN.md section 3; no new body, no redraw).
//   import * as KP from "./legend-kishi-people.mjs";   const g = KP.girl(), s = KP.sister(), n = KP.grandma();   // makeStock persons
//   draw with drawStock(person, pose, at) + actor(person).walk() / play() from folklore/stock unchanged. Owners: "girl" | "sister" | "grandma"
//   (pass { owner } to rename). All three are barefoot except grandma's shoe tips (stock shoe #5a3d2e): shoe = skin, shoeS / sole = skinS.
//   KP.girl({ look: "key" | "design" })  key (default) = the key image I1: gold headwrap (scarf), white blouse, teal skirt, gold sash;
//                                         design = DESIGN table 3: bun, long gold dress, wine sash.
//   KP.sister()  = child, round head, braids, toothgap, nightshirt, teal top, accent gold.   KP.grandma() = elder, round, scarf, lines, blanket, indigo.
//   KP.SKIN = { girl, sister, grandma } -> { skin, skinS, nose } for a prop or a set that must match.
// Colour keys added to the stock (draw.mjs faceSvg): nose (nose line, default #c48a74), blush (cheek, default #f08a96 at 45 %, a given key at 40 %).
// Not built here: the trim band (DESIGN 2.9) and the girl's red-white bead collar of the key image (a shared pattern / a prop).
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
    : { ...common, main: "#2f8f8a", mainS: "#216b6c", blouse: "#f4f2ec", blouseS: "#d6d0c4", sash: "#e0a436", sashS: "#b47f26", scarf: "#e0a436", scarfS: "#b47f26" };
  return makeStock("woman", { owner: o.owner ?? "girl", head: "heart", hair: design ? "bun" : "scarf", face: "mark", garment: design ? "dress" : "blouse",
    palette: "teal", colours: { ...colours, ...(o.colours ?? {}) } });
}

export function sister(o = {}) {
  const S = SKIN.sister;
  return makeStock("child", { owner: o.owner ?? "sister", head: "round", hair: "braids", face: "toothgap", garment: "nightshirt", palette: "teal",
    colours: { ...bare(S), blush: BLUSH, mouth: MOUTH, hair: "#1a1420", hairS: "#100c16", sheen: "#3d3350", top: "#2f8f8a", topS: "#216b6c", accent: "#f2a93b", ...(o.colours ?? {}) } });
}

export function grandma(o = {}) {
  const S = SKIN.grandma;
  return makeStock("elder", { owner: o.owner ?? "grandma", head: "round", hair: "scarf", face: "lines", garment: "blanket", palette: "indigo",
    colours: { skin: S.skin, skinS: S.skinS, nose: S.nose, blush: BLUSH, mouth: "#4a1a26", hair: "#e9e4da", hairS: "#c9c1b3", brow: "#d9d2c4",
      top: "#2b2f6b", topS: "#20234f", shawl: "#363a7d", blanket: "#b5532e", blanketS: "#8a3a20", lining: "#f2a93b", ribbon: "#b5432e", ribbonS: "#8a3220",
      shoe: "#5a3d2e", ...(o.colours ?? {}) } });
}
