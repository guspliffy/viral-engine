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

## Base v2 (11 Dec 2026): use these before writing anything per video
- Faces (Fable F1 spec + F2 check): iris size and height shared by both eyes, lookUp lifts the lid and pupil, not the whole iris (no white
  crescents), half lid / slit = one clean opening with no pale specks, fear capped at 0.75 eye width; `toothgap` teeth only in calm and talk.
  Sheet: `node tools/svg2d/lib/folklore/proof/faces.mjs <tag>` (all kinds + presets x 8 states x yaw 0 / 35).
- Moves: `turn.mjs` (turnTo, yawSnap), `hold.mjs` (reachTo, holdProp, carry), `feet.mjs` (walkTo, onSurface, stairs, shadowX); rows in ACTIONS.md.
- Mouths: `../talk.mjs` makeTalk (word times from vo/*.words.json, wav envelope fallback). Light: `../light.mjs` (floorPool under people,
  bodyLight inside the outline, air glow that skips faces). Sets: `../sets/` (bank of 19 places, contact sheet). Parity: `../proof/parity.mjs`.

## Grown from videos (10 Dec 2026): pick by name, never copy video code
- Slot values added by Kishi (#501): man head `fine`, hair `locks`, face `clean`, garment `pano`, palette `wine` (+ `trimBand()` export);
  woman keys `wrap` / `beads` / `skirtBand` / `bandMark` / `noTails`; child key `hemBand`; face keys `nose`, `blush` for deep skins.
- `presets.mjs`: `preset(name, { owner, colours })` = a whole person. Kishi: `girl-headwrap`, `girl-gold-dress`, `sister-nightshirt`,
  `grandma-blanket`, `man-pano` (the Kishi's human look). Rawhead: `boy-nightshirt` (Tom), `granny-shawl` (Granny). `SKIN` sets for props.
- `layers.mjs`: `drawLayered()` = drawStock + `person.layers` (`freckles6`, `spikes`, `nightshirtClosed`, `toes`, `wool`);
  `headInBed(t, { person })` = a head on the pillow under a quilt, the quilt rising in fear.
- `animals/cat.mjs`: `cat(st)` the farm tabby, `catScare(t, st)` arch + hiss + step back (Fable's Rawhead cat, moved as built).
- Proof: `proof/presets.mjs` (sheet, arm/leg findings 0). All 178 sampled frames match the videos' own files byte for byte.
- Kuchisake (K2, 10 Dec 2026): presets `girl-school` (child round/bowl/toothgap/nightshirt in navy, white shoes; `preset("girl-school", { owner, cheek: "left" | "right" | "off" })`)
  and `granny-kappogi` (elder round/bun/lines/dress, moss, grey bun + dark comb via `ribbon`, cream apron). No new garment slot: the navy nightshirt + sailor collar reads as a school dress.
- `layers.mjs` new layers: `schoolHat` (yellow dome 0.5 hh, brim 1.25 x head, 0.10 over the brows; adds the bowl hair to the jaw in back views), `randoseru` (red pack 0.95 x 0.8 x 0.5 hh,
  chest straps; BEHIND the body in front / 3/4 / profile via the new `BACK_LAYERS` -> drawStock `o.under`, over the back in back views; bobs 0.04 hh against the trunk in a run),
  `sailorCollar` (white, navy stripe, 0.3 hh, V front / square back, head + arms masked out), `candyCheek` (0.12 hh bump, k >= 120, `person.cheek`). Colour keys hat, hatS, pack, packS, brass, collar, collarS, stripe.
- Proof: `proof/school.mjs` (board: both presets 4 views + girl stand / run / turn / lookUp / hideFace / reach + close-up cheek + gran walk / reach / turn / stand; `SCHOOL_SHEET=1 node ...` = the sheet). Gates 0.
- `tall.mjs`: kind `tall` = the woman stretched to H 7.8 (x1.22 limbs, same head, slots and palettes); `makeStock("tall", {...})`, actions via
  `actor({ ...p, kind: "woman" })`. Kuchisake-onna (`legend-kuchi-creature.mjs`) sits on it. (Kuchisake, 10 Dec 2026)
- K2 fix (10 Dec 2026): child slots appended `hair: "bob"` (blunt fringe 0.05 over the brows, bob to the jaw, both ears covered) and `garment: "school"` (navy A-line, hem 1.35 x hip, 5 pleat lines);
  girl-school now uses both. schoolHat = cloth hat (dome 0.34, 6 gore seams, brim 0.16 sloping 25 deg with 2 dips, chin strap); sailorCollar = two flat flaps with V to 0.38 below the neck + white cuff bands; randoseru 0.5 deep in profile; candyCheek sits on the bob's face edge.
- K2 fix 2 (10 Dec 2026): `preset("girl-school", { cheek })` is now ANATOMICAL: "right" / "left" = the girl's own cheek (her right is screen-left facing us); a yaw flip hides it, never mirrors it. `schoolHat` + `randoseru` draw from k 12 (plain shapes below k 40), `sailorCollar` from k 25 (`drawLayered` runs only these three below k 70). Back views (|yaw| > 120) get a continuous neck behind head and collar.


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

## Painted Skin (K2, 11 Dec 2026): pick by name
- Presets (`presets.mjs`, pick with `preset(name, { owner })`, draw with `drawLayered`): `girl-loops` (woman heart/loops/lips/blouse, peach + lilac + jade sash), `servant-brown` (elder dress, brown + cream apron), `scholar-blue` (man fine/topknot/clean/robe), `wife-pine` (woman oval/bun/lips/blouse), `taoist-grey` (elder topknot/longbeard/robe; reads as a man; draw at k x 1.06), `beggar-rags` (man wild/beard/nightshirt, linen, bare feet).
- `layers.mjs` new layers (all draw from k 25-60, internal gates): `crossCollar` (band 0.09, a "y" from the viewer, masked by arms, head and the longbeard), `hairPin` (across the topknot / loops knot; through the low bun in side and back views; keys pin, pinBead), `beltGourd` (two bulbs 0.24 + 0.34, red cord, hangs plumb from the wearer's left hip), `backSword` (hilt 0.35 over the right shoulder, sheath across the back; behind the body via BACK_LAYERS, over the back in back views),
  `rags` (7 hem teeth, 3 stitched patches, rope belt + knot, ONE sleeve torn to the elbow `person.ragArm` "R" | "L", 3 smudges), `splitCorner` (`pose.split` 0..1: at her LEFT mouth corner a tear 0.10 long, 25 deg up-out, 0.05 open, 3 teeth 0.035, green edge 0.012; front + 3/4 only), `greenWrist` (`pose.sleeveBack` 0..1, `pose.sleeveArm` "L" | "R" for one arm even the far one: cuff 0.3 up the forearm, green wrist 0.17 wide, wavy cream glove edge, 2 nail-tips).
- `actions.mjs`: `A.strike({ seated })` (man + elder): the far-side hand swings back and up to overhead (up 1.2 s), waits 0.2 s, comes down to forward in 6 f, holds 2 f, back in 0.6 s; draw the stick or sword with `holdProp(person, pose, at, "L", prop)` (`turn: true`). Proof: `proof/presets-pskin.mjs` (`PSKIN_SHEET=1` writes the sheets), gates 0 except the blow itself (ARM_POP / PROP_POP at 6 f) and 3 FACE_CROSS samples where the arm passes over the head.
- K1 slots (Painted Skin, 11 Dec 2026): man hair `topknot` (knot 0.3, wrap key `wrap`), `wild` (9 tufts), garment `robe`; `topKnot()` exported from man.mjs; elder hair `topknot`, face `longbeard` (white brows, no blush); woman hair `loops`; pose.expr `shut` (key `tie` optional); colours `sash`, `lining`, `wrap`, `brow`.
- `skin.mjs`: `skinCloth(person, state, u, { at, dir, lining, shake })` = any stock person as an empty cloth skin (flat on a table with lips painted in 2 strokes / held + shake / slide / pile / roll; eyes are real holes, cream silk lining, `lining` = a second person's face inside); `skinLast()` gives grips, mouth and brush-tip points. Painted Skin, 11 Dec 2026.
- man.mjs (fix pass): head `scholar` + topknot from behind: hair to the nape (0.38 sides / 0.44 middle), thin nape strip, ears;
  at yaw 90-120 the far-side hair reaches lower.
- skin.mjs (fix pass): o.eyes "holes" (default) = dark almond eye holes with a soft rim, no iris; "painted" = the worn face;
  the held skin gets loose hair falling past the shoulders.
- Prop shelf (give-back 11 Dec 2026): the Painted Skin hand props (brush, whisk, sword, gourd, lamp, candle, silk, stick) are picked by name from `../props/index.mjs` (`prop("pskin-gourd").hold(k)` -> holdProp); its sets are in the set bank (`pskin-study`, `pskin-market-lane`, `pskin-bedroom`).
