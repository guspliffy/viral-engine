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
//   girl-loops        woman heart/loops/lips/blouse: the demon's girl skin worn: peach jacket with wide cream-cuffed sleeves to the wrist, lilac skirt (hem 0.30 above the
//                     floor) with a 0.28 cream cloud-scroll band, blush discs, jade sash with tails, two thin standing hair loops + a horizontal white jade pin with a
//                     hanging bead; layers crossCollar, hairPin, splitCorner (pose.split 0..1: a wedge continuing the lip line, 0.10 long, 3 teeth). (Painted Skin, key I1 / I3)
//   servant-brown     elder round/crownbun/crone/dress: the old servant skin: OPEN eyes (arcs only in pose.expr "warm"), bun seated on the crown, brown top, cream apron; layers crossCollar, greenWrist (pose.sleeveBack 0..1,
//                     one or both near arms; pose.sleeveArm "L" | "R"). (Painted Skin, key I8)
//   scholar-blue      man scholar/topknot/clean/robe: Wang (wider jaw + shoulders, no lashes, straight brows, straight wide sleeve 0.50), blue ankle robe, sash + knot wrap; layer crossCollar. (Painted Skin)
//   wife-pine         woman oval/bun/lips/blouse: Chen, pine jacket, sand skirt, wood hair pin; layers crossCollar, hairPin. (Painted Skin)
//   taoist-grey       elder round/topknot/longbeard/robe: reads as a MAN: grey robe, black band, white hair + full beard, gourd on the belt, sword on the back;
//                     layers crossCollar, hairPin, beltGourd, backSword. Open stern eyes, trim band 0.10 on cuffs + hem. Use k = 1.06 x the man's. (Painted Skin, key I10)
//   beggar-rags       man square/wild/beard/nightshirt (palette linen): the madman: filthy linen nightshirt with 7 hem teeth, 3 patches, rope belt, one sleeve torn to
//                     the elbow, 3 soot smudges, bare feet; layer rags (person.ragArm "R" | "L"). (Painted Skin)
//   girl-linen        child round/plait/freckles/nightshirt (palette cream): linen nightgown (top #ece3cf / #c9bfa8, hem 0.25 above the floor = ankle length via colour key hemLong, trim and plait tie
//                     in the same linen), brown plait (#5a3b2a), bare feet, fair skin (SKIN.fair + nose / blush keys); layers freckles6, nightshirtClosed, toes. Faces: wide, shout, tremble, tearful
//                     (inner brows up), smile (pose.expr "smile", draw.mjs). preset("girl-linen", { owner }). New Jersey 1735, the brave twelfth child, 9.     (Jersey Devil girl)
//   mother-mobcap     woman oval/mobCap/worn/blouse (palette madder): linen mob cap (pouch, frill 9 scallops, band), worn face (lids 30 % down, eye shadows, 2 fine lines, no lip colour), cream shift,
//                     madder-brown shawl crossed over the chest (layer shawlCross), dusk-violet skirt to mid shin, bare feet, fair skin; expr shut = closed eyes without tears (key noTear).
//                     preset("mother-mobcap", { owner }). Mother Leeds, worn out, not old.                                                       (Jersey Devil Mother)
//   girl-redskirt     child round/bob/plain/blusa (palette redskirt): white blouse, 7 grey-white neck dots, red skirt to mid shin with a darker hem band, barefoot (layer toes: k >= 150), skin
//                     #f2d6bf, black bob. Day clothes, girl of 8.                                           (Jorogumo girl, DESIGN 3)
//   girl-palenight    same head / nightshirt (palette palenight): pale lilac knee nightshirt, barefoot, layer toes (close shots).   (Jorogumo girl, night)
//   man-woodcutter    man square/short/clean/tunic (palette woodcutter): indigo work shirt, dark sash, grey trousers, dark boots, layer tenugui (cream towel round the head, small knot, two tails,
//                     indigo dots). Her father.                                                              (Jorogumo, key I6)
//   boy-fisher + papa-fisher (F1a, 21 Dec 2026): drawn by drawFisher (layers.mjs, header there) through drawLayered: ALWAYS drawLayered, never drawStock. Options: { look: "fisher" (default) | "stock" (the B4 drawing), farArm: "back" (default) | "front" }
//   boy-fisher        child round/curls/plain/fisherboy (palette fisherboy): scalloped black curls (11 lobes, 6 inner arcs, ears free), loose cream shirt open at the neck, elbow sleeves,
//                     rust shorts to the knee, bare shins + feet (toes drawn from k 176), deep warm skin (SKIN.deepWarm). Faces: calm, wonder (pose.expr "wonder": looks up, mouth a little open),
//                     fear, held (breath held: wide eyes, closed small mouth), tearful, smile, shout (expr "shout"), talk. pose.wet 0..1 (drawLayered). The Lusca boy, 8.
//   papa-fisher       man long/tightCrop/beard/fisher (palette fisher): tight curls (15 small scallops, high forehead), short beard, teal shirt open at the neck with rolled sleeves, brown belt
//                     + buckle, sand trousers rolled at mid shin, bare feet, deep skin (SKIN.deepMan); layers toes, beltKnife (his right hip; pose.knife 1 = sheathed, 0 = drawn; pose.knifeSide).
//                     Faces: calm, look, fear, held, tearful, smile (gentle), shout (expr "scream"), talk, tender (soft brow, small sad smile). pose.wet 0..1. No hat. The Lusca Papa, ~35.
//   girl-june         child round/sideBraid/freckled/zigzagJumper (palette june): June, 11, 5.2 heads (headScale 0.962): auburn hair (#a5502c) with a side parting + swept fringe and ONE
//                     thick braid (layer braidFront: over the near shoulder in front / 3/4 / profile, down the back from behind), freckles, mustard roll-neck knit jumper (#d9a032) with a
//                     red-and-cream zigzag band round the chest + upper arms, ribbed cuffs + hem, blue jeans (rolled cuffs), grey knit socks. Faces: calm, talk, fear, scream, tearful, smile, wide,
//                     shout, tremble, fakeSleep (eyes shut), press (pressed-shut lips), joy ({ state: "joy", tear: s }). preset("girl-june", { owner, fine: true }).   (Black-Eyed, key I1 / I5)
//   boy-sam           child round/tousled/cheeks/dinoSuit (palette sam): Sam, 6, 4.6 heads (headScale 1.087): short messy auburn hair, round cheeks, green footed one-piece pyjamas (#5f9a5a)
//                     with 14 orange dinosaurs (#e08a3c), ribbed neck + cuffs, zip; layer dinoTail = his stuffed tail (0.55 hh, 3 orange spikes, sways via pose.lag). Same faces.   (Black-Eyed, key I5 / I4)
// Expressions are the stock ones (pose.expr); EXPR keeps the story mappings the videos used, as a starting point.
import { makeStock, SLOTS } from "./stock.mjs";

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
  // ---- Jersey Devil (K2, 11 Dec 2026; DESIGN 3)
  "girl-linen": () => ["child", { head: "round", hair: "plait", face: "freckles", garment: "nightshirt", palette: "cream",
    colours: { ...bare(SKIN.fair), nose: "#c48f72", blush: "#e08a78", mouth: "#8a4a45", hair: "#5a3b2a", hairS: "#3f2a20", sheen: "#8a5f40", browC: "#3f2a20", top: "#ece3cf", topS: "#c9bfa8", accent: "#c9bfa8",
      tie: "#c9bfa8", hemLong: 0.25, tearBrow: "1" } }, ["freckles6", "nightshirtClosed", "toes"]],
  "mother-mobcap": () => ["woman", { head: "oval", hair: "mobCap", face: "worn", garment: "blouse", palette: "madder",
    colours: { ...bare(SKIN.fair), nose: "#c48f72", blush: "#e08a78", under: "#d9a888" } }, ["shawlCross", "toes"]],
  // ---- Painted Skin (K2, 11 Dec 2026; DESIGN 2-3). TODO: girl-loops falls back to hair bun until woman hair `loops` (K1) is in SLOTS.woman.
  "girl-loops": () => ["woman", { head: "heart", hair: SLOTS.woman.hair.includes("loops") ? "loops" : "bun", face: "lips", garment: "blouse", palette: "teal",
    colours: { skin: "#f2d6bf", skinS: "#dcb49c", blush: "#e7a39a", mouth: "#b8334a", iris: "#3a2418", hair: "#15111c", hairS: "#0d0a14", sheen: "#3d3350", blouse: "#f0bfae", blouseS: "#d9a394",
      main: "#b9a6d2", mainS: "#8f7cad", skirtBand: "#f4ead8", bandMark: "#8f7cad", sash: "#9cc3a2", sashS: "#76a083", collar: "#f4ead8", collarS: "#d9cbb2", pin: "#eef3ea", pinBead: "#c9d9c4", shoe: "#d9cfd4",
      cuff: "#f4ead8", cuffS: "#d9cbb2", bandStyle: "cloud", blush12: "#e7a39a" } },
    ["crossCollar", "hairPin", "splitCorner"]],
  "servant-brown": () => ["elder", { head: "round", hair: "crownbun", face: "crone", garment: "dress", palette: "moss",
    colours: { top: "#6b4a34", topS: "#523726", apron: "#cfc4ad", apronS: "#b5aa92", hair: "#b9b4ae", hairS: "#8f8a86", ribbon: "#3a2f45", collar: "#cfc4ad", collarS: "#b5aa92", shoe: "#3a2a24" } },
    ["crossCollar", "greenWrist"]],
  "scholar-blue": () => ["man", { head: "scholar", hair: "topknot", face: "clean", garment: "robe", palette: "teal",
    colours: { skin: "#efcaa8", skinS: "#d9ad8a", hair: "#15111c", hairS: "#0d0a14", top: "#3f5f94", topS: "#2c4570", sash: "#22304f", sashS: "#18223a", wrap: "#22304f", shoe: "#1e1a22", shoeS: "#14121a",
      collar: "#d9d2c0", collarS: "#b8b09c" } }, ["crossCollar"]],
  "wife-pine": () => ["woman", { head: "oval", hair: "bun", face: "lips", garment: "blouse", palette: "teal",
    colours: { skin: "#efcaa8", skinS: "#d9ad8a", hair: "#15111c", hairS: "#0d0a14", mouth: "#a8503f", blouse: "#24564a", blouseS: "#18402f", main: "#c9b08a", mainS: "#a48d68", sash: "#7a4a32", sashS: "#5a3422",
      collar: "#e2d6b8", collarS: "#bfb394", pin: "#8a5a34", pinBead: "#c9a24a", shoe: "#3a2a2a" } }, ["crossCollar", "hairPin"]],
  "taoist-grey": () => ["elder", { head: "round", hair: "topknot", face: "longbeard", garment: "robe", palette: "indigo",
    colours: { skin: "#e6bd98", skinS: "#c99c78", top: "#8f9198", topS: "#6c6e78", shawl: "#8f9198", shawlS: "#6c6e78", lining: "#1e1a22", trim: "#1e1a22", ribbon: "#1e1a22", wrap: "#1e1a22", hair: "#eeeae0", hairS: "#c9c1b3", brow: "#eeeae0",
      collar: "#1e1a22", collarS: "#14121a", pin: "#4a3426", pinBead: "#c9a24a", shoe: "#2a2228", gourd: "#c98a3a", gourdS: "#9c6628", cord: "#b5432e", sheath: "#2a2228", hilt: "#7a3a2a" } },
    ["crossCollar", "hairPin", "beltGourd", "backSword"]],
  "beggar-rags": () => ["man", { head: "square", hair: "wild", face: "beard", garment: "nightshirt", palette: "linen",
    colours: { ...bare({ skin: "#c99872", skinS: "#a97a58" }), hair: "#2a2228", hairS: "#1a1418", top: "#8a7a5c", topS: "#665a42", patch: "#5c6a6e", smudge: "#7a5c44", rope: "#a08a5c", ropeS: "#7c6a44", button: "#665a42" } },
    ["rags"]],
  // ---- Jorogumo (K1, 11 Dec 2026; DESIGN 3): the girl by day / night (same head), her father the woodcutter. Grandma = granny-kappogi as is.
  "girl-redskirt": () => ["child", { head: "round", hair: "bobFull", face: "plain", garment: "blusa", palette: "redskirt",
    colours: { blush: "#e7a39a", mouth: "#8a3a46", hair: "#15111c", hairS: "#0d0a14", sheen: "#3d3350" } }, ["toes"]],
  "girl-palenight": () => ["child", { head: "round", hair: "bobFull", face: "plain", garment: "nightshirt", palette: "palenight",
    colours: { blush: "#e7a39a", mouth: "#8a3a46", hair: "#15111c", hairS: "#0d0a14", sheen: "#3d3350" } }, ["toes"]],
  // ---- Black-Eyed Children (K1, 21 Dec 2026): the two siblings; the colours live in the child palettes june / sam (child.mjs)
  "girl-june": () => ["child", { head: "round", hair: "sideBraid", face: "freckled", garment: "zigzagJumper", palette: "june", colours: {} }, ["braidFront"], { headScale: 0.962 }],
  "boy-sam": () => ["child", { head: "round", hair: "tousled", face: "cheeks", garment: "dinoSuit", palette: "sam", colours: {} }, ["dinoTail"], { headScale: 1.087 }],
  "man-woodcutter": () => ["man", { head: "square", hair: "short", face: "clean", garment: "tunic", palette: "woodcutter",
    colours: {} }, ["tenugui"]],
  // ---- The Lusca (B4, 21 Dec 2026; DESIGN 4, key I1 / I8): the boy and Papa. Same k for both = true heights (boy 5.0 hh, Papa 6.8 hh).
  "boy-fisher": () => ["child", { head: "round", hair: "curls", face: "plain", garment: "fisherboy", palette: "fisherboy",
    colours: { ...bare(SKIN.deepWarm), blush: BLUSH, mouth: "#8a4a44", ...DARK_HAIR } }, ["toes"], { look: "fisher", farArm: "back" }],
  "papa-fisher": () => ["man", { head: "long", hair: "tightCrop", face: "beard", garment: "fisher", palette: "fisher",
    colours: { ...bare(SKIN.deepMan), mouth: "#6b3531", ...DARK_HAIR } }, ["toes", "beltKnife"], { look: "fisher", farArm: "back" }],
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
  if (o.fine) p.fine = o.fine;                  // the fine finish (fine.mjs)
  if (o.cloth) p.cloth = o.cloth;
  Object.assign(p, extra);                      // girl-llano: p.hat
  if (p.look === "fisher" && kind === "child") p.fig.P.hand = 0.58;   // the boy's closed fist = 0.45 hh (the hand gate's floor)
  if (o.look != null) p.look = o.look; if (o.farArm != null) p.farArm = o.farArm;   // The Lusca people: look "fisher" (default) | "stock"; farArm "back" | "front"
  if (o.cheek != null) p.cheek = o.cheek;   // girl-school: candyCheek side
  return p;
}

// the story expressions the videos used (stock pose.expr values)
export const EXPR = {
  "boy-nightshirt": { calm: "calm", worried: { state: "talk", talk: 0.15, look: -0.5 }, fear: "fear", scream: "scream" },
  "granny-shawl": { warm: { state: "talk", talk: 0.35 }, serious: "stern", shouting: { state: "stern", talk: 1 }, horror: "fear" },
  "man-pano": { smile: "calm", cold: "cold" },
  "boy-fisher": { calm: "calm", look: "wonder", fear: "fear", held: "held", tearful: "tearful", smile: "smile", shout: "scream", talk: "talk" },
  "papa-fisher": { calm: "calm", look: "look", fear: "fear", held: "held", tearful: "tearful", smile: "smile", shout: "scream", talk: "talk", tender: "tender" },
};
