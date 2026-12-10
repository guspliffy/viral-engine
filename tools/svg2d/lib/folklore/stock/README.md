# Folklore stock cast (coded people, Fable DESIGN 9 Dec 2026)
Four bodies (child, woman, man, elder) drawn in code on folkFigure; a video makes new people by changing identity slots, never by redrawing.
```js
import { makeStock, drawStock, SLOTS, resetIds } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
const ana = makeStock("woman", { owner: "ana", hair: "scarf", palette: "plum" });   // slots: SLOTS.woman (first = default)
const A = actor(ana, { dir: -1 }), clips = [A.walk(), A.lookUp(), A.scream()];       // only actions in ACTIONS.md
resetIds();                                                                         // once per frame, not per figure
const s = play(t, ...clips);                                                         // { pose, yaw, x (hh) }
svg += drawStock(ana, s.pose, { x: 300 + s.x * 88, y: 1580, k: 88, yaw: s.yaw, on: "floor" });   // + logSurface floor
```
Slots per person: head, hair, face, garment, palette; colours are hex or keys the video maps (o.map).
Proof: proof/board.mjs (two pairs do every action), proof/lineup.mjs; gates: limbgate, armcheck/legcheck --every 0.1,
proof/facecheck.mjs (FACE_CROSS), all 0 before a render.

## Grown from videos (10 Dec 2026): pick by name, never copy video code
- Slot values added by Kishi (#501): man head `fine`, hair `locks`, face `clean`, garment `pano`, palette `wine` (+ `trimBand()` export);
  woman keys `wrap` / `beads` / `skirtBand` / `bandMark` / `noTails`; child key `hemBand`; face keys `nose`, `blush` for deep skins.
- `presets.mjs`: `preset(name, { owner, colours })` = a whole person. Kishi: `girl-headwrap`, `girl-gold-dress`, `sister-nightshirt`,
  `grandma-blanket`, `man-pano` (the Kishi's human look). Rawhead: `boy-nightshirt` (Tom), `granny-shawl` (Granny). `SKIN` sets for props.
- `layers.mjs`: `drawLayered()` = drawStock + `person.layers` (`freckles6`, `spikes`, `nightshirtClosed`, `toes`, `wool`);
  `headInBed(t, { person })` = a head on the pillow under a quilt, the quilt rising in fear.
- `animals/cat.mjs`: `cat(st)` the farm tabby, `catScare(t, st)` arch + hiss + step back (Fable's Rawhead cat, moved as built).
- Proof: `proof/presets.mjs` (sheet, arm/leg findings 0). All 178 sampled frames match the videos' own files byte for byte.

## Slot values added by videos (reuse them; one line each: value, what it is, which video added it)
- man hair `bonnet`: poke bonnet (crown pouch, stiff horseshoe brim, white scalloped frill, chin bow; back = caul + nape curtain, no hair or skin shows). Hand of Glory, 10 Dec 2026.
- man face `powder`: powdered face over stubble with its own eyes / brows / mouth in two states, `pose.man` 0 granny (brim shadow over the eyes, low lids, smile) .. 1 man (stare, straight mouth, stubble); default follows the head nod (>= +4 granny, <= -4 man). Brings its colours (faceCol). Hand of Glory.
- man garment `gown`: long dress (hem 0.34 above the floor, mud band), crossed plaid shawl with a hip end, knit mitts, belt knife (`pose.knife` 0..1 uncovers it, `pose.knifeSide`), muddy hobnail boots; walk, kneel (one knee) and reach proven, no sit. Hand of Glory.
- man palette `soot`: near-black indigo dress, mauve plaid shawl, wine ribbon, cream frill, mud; the darkest tall shape of a film. Hand of Glory.
- man hair `nightcap`: cap volume with a rolled cuff, floppy cone tail + tassel (`pose.tailSide` -1 away / +1 forward, `pose.tail` deg swing). Hand of Glory.
- man garment `nightshirt`: knee coat closed in front, placket + 3 buttons, open V collar, bare shins and bare feet (needs a palette whose `shoe` is skin, e.g. linen). Hand of Glory.
- man palette `linen`: cream shirt + cap, grey-brown beard and brows, skin-coloured feet. Hand of Glory.
- creature (not a slot): the Hand of Glory itself is `../cast/hand-of-glory.mjs` (usage header there; `gloryRim` / `gloryFace` put its light on any stock person).
- soft sleeve (stock.mjs `armSvg`, Hand of Glory Fable check 8): on the palettes `linen` (man) and `cream` (child), or with `fit.sleeve.soft: true`, the sleeve top follows the shoulder slope with corners rounded 0.08 hh and the sleeve ends in a straight cuff band 0.06 hh in the garment shade. Every other outfit draws as before (stock proof board svg identical).
- man palette `linen` + face `beard`: shaped beard (top edge from the sideburn to the mouth corner, moustache M, bare patch under the lip, 6 ticks) and thin eye lids; other palettes keep the stock beard.
- man face `powder` + `pose.cloth.kneel`: eyes look down (iris low, lid over the top 30 %), mouth closed straight, even when the kneel action plays expr fear.
- child hair `plait`: one long side plait with a ribbon tie, hair parted in the middle. Hand of Glory, 10 Dec 2026.
- child garment `nightshawl`: ankle-length cream nightshirt with a knitted shawl over the shoulders, bare feet (needs a palette whose `shoe` is skin, e.g. cream). Hand of Glory.
- child palette `cream`: cream nightshirt, rust knitted shawl, brown hair, hazel iris, skin-coloured feet. Hand of Glory.
- child expr states `fakeSleep` / `slit` / `tremble` / `wide` / `shout` (child.mjs): pretending to sleep, one eye slit open, held breath, eyes wide, shouting. Any child slot set can use them. Hand of Glory.
