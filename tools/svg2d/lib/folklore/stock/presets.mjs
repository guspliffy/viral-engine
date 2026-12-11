// Folklore stock PRESETS: whole people that a video made once from the stock (slot values + colours + layers), kept so the next video
// picks them by name instead of copying video code. Kishi (10 Dec 2026, legend-kishi-people.mjs / -creature.mjs IDENTITY) and
// Rawhead and Bloody Bones (10 Dec 2026, legend-rawhead-people.mjs tom / granny). Values copied exactly; the video files stay as rendered.
//   import { preset, PRESETS, SKIN } from "./folklore/stock/presets.mjs";
//   import { drawLayered } from "./folklore/stock/layers.mjs";
//   const g = preset("girl-headwrap", { owner: "ana" });     // a makeStock person (+ .layers); o.colours overrides any key
//   svg += drawLayered(g, pose, { x, y, k, yaw, on: "floor" });   // = drawStock when the preset has no layers
// Presets (kind, look; source):
//   girl-headwrap     woman heart/scarf/mark/blouse: gold headwrap, white blouse, teal skirt with a cream band + teal diamonds, teal sash with
//                     a hip tail (o.wrap "on" | "lifted" | "torn"; pose.wrap per frame), 13 red/white beads (o.beads "worn" | "none"), barefoot,
//                     deep warm skin.                                                                 (Kishi girl, key look I1)
//   girl-gold-dress   woman heart/bun/mark/dress: long gold dress, wine sash, barefoot, deep warm skin.  (Kishi girl, design look)
//   sister-nightshirt child round/braids/toothgap/nightshirt: mustard tunic, red accent + hem band, barefoot, deep golden skin. (Kishi sister)
//   grandma-blanket   elder round/scarf/lines/blanket: indigo, brick blanket with gold lining, shoe tips, deep skin, white hair. (Kishi grandma)
//   man-pano          man fine/locks/clean/pano: wine tunic, indigo knee wrap with gold diamond trim, gold sash knot, long plain hair fall,
//                     deep skin, sweet smile (pose.expr "cold" = straight line). The Kishi's HUMAN look; his 10 locks + back face stay
//                     in legend-kishi-creature.mjs (the monster).                                        (Kishi, human look)
//   boy-nightshirt    child round/spiky/freckles/nightshirt: cream closed nightshirt with blue trim, brown spiky hair, fair skin, barefoot;
//                     layers freckles6, spikes, nightshirtClosed, toes. Use k = 0.94 x an elder's.     (Rawhead, Tom)
//   granny-shawl      elder round/bun/lines/robe: dark blue dress, linen lining, grey knitted shawl (layer wool), blue ribbon. (Rawhead, Granny)
//   girl-school       child round/bob/toothgap/school: navy A-line school dress (5 pleats), bare shins, white shoes, blunt-fringe bob over both ears; layers schoolHat
//                     (yellow, brim 1.25 x head), randoseru (red, behind the body in front / 3/4 / profile views), sailorCollar (white, navy stripe),
//                     candyCheek (o.cheek "left" | "right" (default) | "off"; close-ups only, k >= 120). Japan 1979 schoolgirl.  (Kuchisake girl, key I4 / I6)
//   granny-kappogi    elder round/bun/lines/dress: moss house dress + cream apron (reads as a kappogi), grey bun + dark comb (ribbon key).  (Kuchisake grandmother)
//   girl-llano        child round/plait/freckles/blusa (palette llano): loose white blouse with a row of 7 ochre dots at the round neck, elbow sleeves, faded teal
//                     skirt to mid shin (hem band 0.08), one long plait + ochre tie, bare feet, warm tan skin; layers strawHat (brim 1.6 x head, crown 0.30), toes,
//                     plaitFront (plait over the near shoulder in front / 3/4 views, gold bow); brows level (browC: the girl face redraws eyes + brows). preset("girl-llano", { owner, hat })
//                     o.hat "on" (default) | "back" (hat on her back, string a V on the chest) | "off"; pose.hat per frame overrides. Venezuelan llanos girl, 9. (El Silbon, 11 Dec)
//   abuela-shawl      elder round/bun/lines/robe: dark blue shawl (layer wool) over a long plum skirt-dress, cream lining at neck and cuffs, grey bun + ochre ribbon, warm tan
//                     skin. preset("abuela-shawl", { owner }). (El Silbon grandmother)
// Expressions are the stock ones (pose.expr); EXPR keeps the story mappings the videos used, as a starting point.
import { makeStock } from "./stock.mjs";

// skin sets for a prop or set that must match a preset's skin
export const SKIN = {
  deepWarm: { skin: "#9a6844", skinS: "#7c5134", nose: "#6e4630" },     // girl-headwrap, girl-gold-dress
  deepGolden: { skin: "#a5714b", skinS: "#855839", nose: "#774d33" },   // sister-nightshirt
  deepElder: { skin: "#8a5c40", skinS: "#6e4732", nose: "#62402c" },    // grandma-blanket
  deepMan: { skin: "#94603e", skinS: "#764a30", nose: "#6a4029" },      // man-pano (stock man palette wine)
  warmTan: { skin: "#c98f62", skinS: "#a9734c", nose: "#96623f" },      // girl-llano, abuela-shawl (El Silbon, 11 Dec)
  fair: { skin: "#f3cdb0", skinS: "#e2b89c" },                          // boy-nightshirt, granny-shawl (stock skin)
};
const bare = (s) => ({ ...s, shoe: s.skin, shoeS: s.skinS, sole: s.skinS });
const BLUSH = "#c2553f", MOUTH = "#5a2030", DARK_HAIR = { hair: "#1a1420", hairS: "#100c16", sheen: "#3d3350" };

const DEFS = {
  "girl-headwrap": (o) => ["woman", { head: "heart", hair: "scarf", face: "mark", garment: "blouse", palette: "teal",
    colours: { ...bare(SKIN.deepWarm), blush: BLUSH, mouth: MOUTH, ...DARK_HAIR, main: "#2f8f8a", mainS: "#216b6c", blouse: "#f4f2ec", blouseS: "#d6d0c4",
      sash: "#216b6c", sashS: "#18504f", noTails: "1", skirtBand: "#e8dcc0", bandMark: "#216b6c", cream: "#e8dcc0", wrap: o.wrap ?? "on",
      beads: o.beads ?? "worn", scarf: "#e0a436", scarfS: "#b47f26" } }],
  "girl-gold-dress": () => ["woman", { head: "heart", hair: "bun", face: "mark", garment: "dress", palette: "teal",
    colours: { ...bare(SKIN.deepWarm), blush: BLUSH, mouth: MOUTH, ...DARK_HAIR, main: "#e0a436", mainS: "#b47f26", sash: "#b5432e", sashS: "#8a3220" } }],
  "sister-nightshirt": () => ["child", { head: "round", hair: "braids", face: "toothgap", garment: "nightshirt", palette: "teal",
    colours: { ...bare(SKIN.deepGolden), blush: BLUSH, mouth: MOUTH, ...DARK_HAIR, top: "#e0a436", topS: "#b47f26", accent: "#b5432e", hemBand: "#b5432e" } }],
  "grandma-blanket": () => ["elder", { head: "round", hair: "scarf", face: "lines", garment: "blanket", palette: "indigo",
    colours: { ...SKIN.deepElder, blush: BLUSH, mouth: "#4a1a26", hair: "#e9e4da", hairS: "#c9c1b3", brow: "#d9d2c4", top: "#2b2f6b", topS: "#20234f",
      shawl: "#363a7d", blanket: "#b5532e", blanketS: "#8a3a20", lining: "#f2a93b", ribbon: "#b5432e", ribbonS: "#8a3220", shoe: "#5a3d2e" } }],
  "man-pano": () => ["man", { head: "fine", hair: "locks", face: "clean", garment: "pano", palette: "wine", colours: {} }],
  "boy-nightshirt": () => ["child", { head: "round", hair: "spiky", face: "freckles", garment: "nightshirt", palette: "red",
    colours: { top: "#ece4d0", topS: "#cfc3a8", accent: "#6f8fb0", hair: "#6b4a2e", sheen: "#9a7448", shoe: "#f3cdb0", sole: "#e2b89c" } },
    ["freckles6", "spikes", "nightshirtClosed", "toes"]],
  "granny-shawl": () => ["elder", { head: "round", hair: "bun", face: "lines", garment: "robe", palette: "indigo",
    colours: { top: "#34405c", topS: "#263049", shawl: "#9a9690", shawlS: "#77736f", lining: "#c9b89a", ribbon: "#6f8fb0" } }, ["wool"]],
  "girl-school": () => ["child", { head: "round", hair: "bob", face: "toothgap", garment: "school", palette: "teal",
    colours: { top: "#27306b", topS: "#1b214d", accent: "#27306b", shoe: "#f2eff6", sole: "#bdb6cc", hat: "#f2c21f", hatS: "#c9971a", pack: "#d2243c", packS: "#a01829",
      brass: "#d9a441", collar: "#f4f2ec", collarS: "#d6d0c4", stripe: "#27306b" } }, ["schoolHat", "randoseru", "sailorCollar", "candyCheek"]],
  "girl-llano": (o) => ["child", { head: "round", hair: "plait", face: "freckles", garment: "blusa", palette: "llano",
    colours: { ...bare(SKIN.warmTan), blush: BLUSH, mouth: MOUTH, ...DARK_HAIR, tie: "#d9a441", brow: "none", browC: "#1a1420" } }, ["strawHat", "toes", "plaitFront"], { hat: o.hat ?? "on" }],
  "abuela-shawl": () => ["elder", { head: "round", hair: "bun", face: "lines", garment: "robe", palette: "indigo",
    colours: { ...SKIN.warmTan, blush: BLUSH, mouth: MOUTH, hair: "#b9b4ae", hairS: "#8f8a86", brow: "#a9a49e", top: "#5a2a4a", topS: "#43203a", shawl: "#2b2f6b", shawlS: "#20234f",
      lining: "#efe6d0", ribbon: "#d9a441", shoe: "#3a2f2a" } }, ["wool"]],
  "granny-kappogi": () => ["elder", { head: "round", hair: "bun", face: "lines", garment: "dress", palette: "moss",
    colours: { hair: "#b9b4ae", hairS: "#8f8a86", ribbon: "#3a2f45" } }, []],
};
export const PRESETS = Object.keys(DEFS);

// o = { owner (default = the preset name), colours (override any key), wrap, beads (girl-headwrap), cheek (girl-school), layers (replace the preset's layers) }
export function preset(name, o = {}) {
  const def = DEFS[name];
  if (!def) throw new Error(`stock preset: unknown ${name}; choose one of ${PRESETS.join(" | ")}`);
  const [kind, id, layers = [], extra = {}] = def(o);
  const p = makeStock(kind, { ...id, owner: o.owner ?? name, colours: { ...id.colours, ...(o.colours ?? {}) } });
  p.preset = name;
  p.layers = o.layers ?? layers;
  Object.assign(p, extra);                      // girl-llano: p.hat
  if (o.cheek != null) p.cheek = o.cheek;   // girl-school: candyCheek side
  return p;
}

// the story expressions the videos used (stock pose.expr values)
export const EXPR = {
  "boy-nightshirt": { calm: "calm", worried: { state: "talk", talk: 0.15, look: -0.5 }, fear: "fear", scream: "scream" },
  "granny-shawl": { warm: { state: "talk", talk: 0.35 }, serious: "stern", shouting: { state: "stern", talk: 1 }, horror: "fear" },
  "man-pano": { smile: "calm", cold: "cold" },
};
