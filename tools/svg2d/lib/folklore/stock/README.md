# Folklore stock cast (coded people, Fable DESIGN 9 Dec 2026)

**People who touch each other or things (hug, carry, give, sit at a table): use the movement base, `../base/README.md`.**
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
- Poses: `poses.mjs` (47 poses), `run.mjs` (running from every side), `pairs.mjs` (hug, hand in hand, carry): table in ACTIONS.md "Pose library" (21 Dec 2026).
- Life: `life.mjs` live() round every person's play() (order, settle, cloth lag, listeners); chain() for a monster's spine or tentacle.
- Finish: `fine: true` in preset() / on any person (`fine.mjs`, 21 Dec 2026): form shading, folds, hair strands, lips and a real profile (the eyes stay the plain ones), simple hands (one shape + thumb; `fine: { hands: "lines" }` = the finger lines of the videos of 21 Dec), the frame's light as `{ light: { from, col, a } }`, cloth patterns in `person.cloth`, a walk with arm swing and straight legs, a first step that goes forward, elbows that never jump sides. Every new video sets it; without it a person draws byte for byte as before. Monsters, sets, shadows, air: `../finish.mjs`. Proof: `../proof/fine-board.mjs` (FINE=before | after).
- Weather, water, fire: `../elements/` (its README.md): rain, snow, fog, sea, beach, candle, fire, fireplace that always move, with a strength, a seed, wind and stops on a beat, in the colours of the shot. Use these before drawing new ones. Proof: `../proof/elements-board.mjs`.
- Mouths: `../talk.mjs` makeTalk (word times from vo/*.words.json, wav envelope fallback). Light: `../light.mjs` (floorPool under people,
  bodyLight inside the outline, air glow that skips faces). Sets: `../sets/` (bank of 19 places, contact sheet). Parity: `../proof/parity.mjs`.

## Animals (23 Dec 2026)
- `animals/`: dog, cat, crow, owl, hen, rooster, chick, small birds, gull; `animal(kind, { look, script })`, every yaw, 33 looks, walk to flight. Table: `animals/ANIMALS.md`. Clip: `proof/animals-board.mjs`, check: `proof/animals-check.mjs`. Horse: `../cast/faxi.mjs`.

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


### El Silbón (11 Dec 2026)
- layer `strawHat` (layers.mjs, K2): wide straw hat, crown 0.38, brim 0.22 deep, 1.35 x head wide; `pose.hat` / `person.hat` "on" (brim edge 0.10 above the brows, chin string along the head outline) | "back" (flat disc between the shoulder blades, crown out: behind the body in front / 3/4, over it from behind, a trapezoid in profile; the string a V on the chest) | "off". Keys straw #d8b565, strawS #b08c45, string #7c5e2f. Draws from k 12.
- child garment `blusa` + palette `llano` (child.mjs, K2): loose white blouse to the hip (top #f1ebdc), round neck with a row of 7 ochre dots (key dots), soft elbow sleeves, plain faded teal skirt to mid shin (keys skirt #6fa39b / skirtS #4f807a) with a 0.08 hem band, bare feet (palette shoe keys = warm tan skin). Proofs: stand, run, turn, lookUp, kneel, hideFace, reach.
- `SKIN.warmTan` (presets.mjs, K2): skin #c98f62 / #a9734c, nose #96623f (blush #c2553f is the preset's). SKIN lives in presets.mjs, not stock.mjs.
- exprs `whistle` + `tearful` (draw.mjs exprOf + faceSvg, K2; any person): `whistle` = lip ring (outer 0.07 hh at talk 0, +0.03 at talk 1) with a dark hole, so the talk driver opens it; `tearful` = inner brows +0.05, lower-lid shine #dfe9f5 on both eyes, small down mouth (a talk value > 0.05 takes the normal talking mouth); the elder shows open eyes in `tearful`. `pose.expr: { state: "whistle", talk }`. Not mapped for the cream child's girlFace brows, and a toothgap face still draws teeth in `whistle`.
- presets `girl-llano` (child round/plait/freckles/blusa, palette llano, layers strawHat + toes, warm tan skin, `preset("girl-llano", { owner, hat })`, hat "on" default) and `abuela-shawl` (elder round/bun/lines/robe, layer wool: dark blue shawl, long plum skirt-dress, cream lining, grey bun + ochre ribbon, warm tan skin). Both listed in the presets.mjs header.
- Proof: `proof/llano.mjs` (TIMELINE board; `LLANO_SHEET=1 node ... [out.jpg]` writes sheet A + `-b`): both presets front / 3/4 / profile / back, hat on and on her back, girl stand / run / turn / lookUp / kneel / hideFace / reach, whistle + tearful close-ups (k 330), grandmother walk / reach / turn / stand + close-up. Gates 0; the 3240 sampled frames of the old presets are byte-identical.
- action `A.earCup(dur 3.6, { yaw, side, behind, wristY, roll })` (actions.mjs, K3; any person): one hand cupped behind the ear on hideFace's path (hand up, fold layout rises to the ear: wrist 0.35 hh behind it, mitten palm forward), head roll 8, lean 4, in 1.3 s / out 1.3 s; `yaw` 0 / rest 35 / 90 (capped at 82: the fold picks its side from shoulder vs neck on screen), `side` "near" | "far". Proof `proof/hammock.mjs` shot `earCup` (child + elder, front / 3/4 / profile).
- action `A.crawl({ cycles 2, rim, from })` (actions.mjs, K3; CHILD, profile only): down to hands and knees (1.7 s), the kit crawl (20 f a cycle, 0.5 hh a cycle, trunk level at 1.5 hh, planted hands and knees never slide, feet trail BACK: yaw 180 pitch 20), up (2.0 s); skirt pools over hips and knees (cloth.kneel 1); `rim: true` = the near hand stays straight on a point 0.12 hh over the floor (`clip.rim(t)` gives it for the plate), or `rim(t, state) -> [x, y]`; the clip ends at `x = from + clip.D`. Proof `proof/crawl.mjs`. Not clean: the foot turn in the two transitions (FOOT_BACK / FOOT_UP, 0.2-0.3 s); the fallback is cropping above her waist.
- `hammock.mjs` (K3): prop `hammock(a, b, load, { k, floor, seat, seatX, sway, colour, legs })` (sag solved so the pelvis sits at `seat` hh; dent 0.25 x 1.4 x load; near rim over the hips, far rim behind the back; woven diamond band + fringe + ropes; `back` / `front` svg so a sitter goes between), poses `hammockSit(A, H, t, { yaw, dangle, soleY, footZ, legSwing })` (girl seat 1.9 hh feet 0.5 off the floor | adult seat 1.5 feet flat) and `hammockLie(A, H, t, { head, incline 35, cover })` returning `{ pose, at }` for drawStock, `drawHammock(person, H, s)` (shins / robe redrawn over the near band, near hand over the blanket), `hammockSwing(t, { amp 3, T 2, die })` (leaving: dent out in 8 f = load 1 -> 0, empty swing 6 deg dying over 45 f). Usage header in the file; proof `proof/hammock.mjs` (`HAMMOCK_SHEET=1 node ... [out.jpg]`).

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
- creature (not a slot): El Silbón is ../cast/silbon.mjs (usage header there: moves, gap rig with o.at, face states, finger poses, bone() / sack() painters; proof: cast/silbon-proof.mjs). Silbón, 11 Dec 2026.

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
- Prop shelf (give-back 11 Dec 2026): Painted Skin (brush, whisk, sword, gourd, lamp, candle, silk, stick) and El Silbón (chili string, tin plate, candle, door bar, bone, water jar, gourd cup, saint print, hat, cuatro, gourds, cowhide stool) hand props are picked by name from `../props/index.mjs` (`prop("pskin-gourd").hold(k)` -> holdProp); their sets are in the set bank (`pskin-*`, `silbon-porch`, `silbon-room` with `.hammock()`, `silbon-backwall`).

### Jersey Devil (11 Dec 2026): pick by name
- Presets (`presets.mjs`): `girl-linen` (child round/plait/freckles/nightshirt, palette cream: ankle-length linen nightgown via colour key `hemLong`, the brave twelfth child, ~9) and `mother-mobcap` (woman oval/mobCap/worn/blouse, palette madder: linen mob cap, worn-out face, cream shift + madder bodice, Mother Leeds).
- Slots: woman hair `mobCap` (pouch, 9-scallop frill, band), face `worn` (lids 22 % down + outer-corner droop `sp.droop`, inner brow up 0.05, under-eye wedges, 2 fine lines, no lip colour: tired and sad, not old; fix pass 11 Dec), palette `madder`; child colour key `hemLong`.
- draw.mjs: pose.expr `smile` (any person, soft closed smile), `blushOp`, eyeSvg option `droop` (default 0: no other face changes).
- layers.mjs: `shawlCross` (triangular shawl crossed over the chest, woman); `headInBed` takes `arm` (one arm out of the quilt reaching a target) and works with plait hair.
- hold.mjs `holdBoth` (both hands on one prop, `grip2` in prop cm) + actions rockBundle, handToMouth, fallBack (child kneel), openArms, lapHold (ACTIONS.md "Jersey Devil / Leeds moves"). Proofs: proof/leeds-look.mjs, proof/leeds-moves.mjs.
- creature (not a slot): the Jersey Devil is ../cast/jersey-devil.mjs (Fable: moves, wall shadow, blanket, door hooves, eye/mouth states; proof cast/jersey-devil-proof.mjs). Sets: bank `rawhead-room` + JD_VIEWS, parts hearth/door/storm/jd-room; props jd-horseshoe, jd-hammer, jd-logs, jd-bucket on the prop shelf.

### Jorōgumo people (K1, 11 Dec 2026)
- child palettes `redskirt` (blusa: white top, 7 grey-white neck dots, red skirt #d23a34 / #a3262a with its darker hem band, shoe = skin) and `palenight` (nightshirt #e6e2ee / #c4c0d6, shoe = skin); both carry skin #f2d6bf / #dcb49c. Child face value `plain` (no freckles, no teeth, no plaster).
- man palette `woodcutter` (indigo shirt #4a5f8c / #34466b, sash = belt #2a3350, grey trousers, dark boots #1f1d26, own skin / hair; `cuff` key kept, the stock tunic cuff is the shade) and hair value `short` (the crop, but from behind the hair runs down to the nape).
- layer `tenugui` (layers.mjs): towel round the head, band 0.16 hh just over the brows, indigo dots in 2 rows every 0.11, small knot + two tails (0.28 / 0.22) at the back, no bow; every yaw (front half of the band over the head; knot + tails behind the head until it turns, over the nape from behind); tails lag via `pose.lag` (hh) or -face side x 0.12 x pose.cloth.run. Keys tenu, tenuS, tenuDot.
- presets `girl-redskirt` (child round/bob/plain/blusa, layer toes), `girl-palenight` (same head, nightshirt, layer toes), `man-woodcutter` (man square/short/clean/tunic + tenugui); `preset("granny-kappogi")` is the grandmother as is. Proof `proof/joro-people.mjs` (`JORO_SHEET=1`).
- `embrace.mjs`: `embrace(F, K, t, { phase: "kneel" | "clutch" | "headUp" | "stroke" | "walk", yaw })` = a kneeling father holds his daughter (hands on her back, her head on his shoulder, he strokes her hair, he stands and carries her away); `drawEmbrace(father, girl, s, at)` draws both in the right order. Usage header in the file; proof `proof/embrace.mjs` (`EMB_SHEET=1`).

### Jorōgumo lying moves (K2, 11 Dec 2026)
- `lie.mjs` (usage header in the file): `lieSide(A, t, o)` = girl asleep on her side on a rock by the pool (lids fakeSleep / slit with a 4 f pulse list, foot in the water, slide 0.3 hh, sink to the knees with a water-cut hint, wake = sits up, shout, wrist to `grabAt`; returns the ankle points); `futonLie(A, t, o)` = on the back, head on `o.pillow`, quilt drawn (eyes shut / open / look, sitUp in 14 f with the quilt sliding to the lap, wallSit with an axe across the knees, doze = head drops onto the axe over 1 s; man, child, elder; views side, above34, feet, above); `dragFeetFirst(A, t, o)` = prone, arms forward, clawing 8 f a hand, pulled feet first at `o.speed`, `reverse` = pulled back by the arms (returns ankle points + a clip hint for the dark corner). Draw with `drawLie` / `drawFuton` / `drawDrag`. Lying is `at.rot` (roll about the pelvis); contacts are computed (pelvis on the mat, head on the pillow, hand on the floor). Proof `proof/lie.mjs` (`LIE_SHEET=1` writes `lie-moves*.jpg`), triage `proof/lie.limb-warns.txt`.
- Limits: wallSit / axe / doze only in side and above34 (feet and above views: shut / open / look / out / sitUp); prone legs are straight (kit knees bend forward only); the girl presets in the proof are stand-ins (use `girl-redskirt` / `girl-palenight`); the caller picks the sink / slide x (edge minus 1.3 to 1.6 k); no hair / hem lag in the drag.
- embrace X5 (11 Dec 2026): arms rebuilt flat with fixed elbow sides; 10 f wrap behind his neck; yaw 180/155 show only his hanging upper arms, she stands 0.8 hh out with her face 33 deg to camera; child hair `bobFull`; soft sleeves on redskirt/palenight/woodcutter. Yaw 90 is not fixed (unused).
- presets `boy-fisher`, `papa-fisher` (The Lusca, 22 Dec 2026; black curls, dark skin, teal shirt, rolled trousers, belt knife): ALWAYS through `drawLayered` (drawFisher in layers.mjs); options `{ look: "fisher" | "stock", farArm: "back" | "front" }`.
- `boat-moves.mjs`: leanOver, rowSeat, stiffSit, clawSand + drawClaw + digs, lyingPair, thrownPair, pullArm, giveArm, kneelTo, ripRope, fists, armOver (usage in its header).

### Black-Eyed siblings (K1, 21 Dec 2026): June (11) and Sam (6), both proven plain and with `fine`
- Presets `girl-june` (5.2 heads) and `boy-sam` (4.6 heads): `preset("girl-june", { owner, fine: { light: {...} } })`, draw with `drawLayered`. Child slots appended: hair `sideBraid` / `tousled`, face `freckled` / `cheeks`, garment `zigzagJumper` / `dinoSuit`, palette `june` / `sam` (all colours in child.mjs `palettes`; keys zzRed, zzCream, cuff, dino, tie, tearBrow). Header of the block at the end of child.mjs.
- Layers (layers.mjs): `braidFront` (June's ONE thick 5-lobe braid over the near shoulder in front / 3/4 / profile; from behind it hangs down the back from the hair slot; `pose.plait` deg swings it) and `dinoTail` (Sam's stuffed tail, 0.55 hh, 3 orange spikes, behind the body or over it from behind, `pose.lag` hh sways it).
- Faces for the girl-face children (palette with browC): stock calm / talk / fear / scream / tearful / smile, the girl's wide / shout / tremble / fakeSleep (eyes shut) / slit, new `press` (pressed-shut lips, eyes open) and `{ state: "joy", tear: seconds }` (smile, wet lids, a tear from each eye, the second 4 f later).
- stock.mjs, three opt-in hooks (absent = every older person byte for byte the same, parity passes): `identity.headScale` / `person.headScale` (head drawn at that x of the stock head, chin fixed; `headScaled()` shared with layers.mjs `headOf`), `fit.sleeve.deco(args)` (a pattern over the sleeve, plain and fine), `fit.legDeco(S, args)` (leg detail after the trouser, plain and fine).
- Proof: `proof/bek-people.mjs` (fine on; `BEK_FINE=0` plain; `BEK_SHEET=1 [dir]` writes siblings / siblings-faces / siblings-moves sheets; `BEK_ONLY=a,b` plays only those shots). Triage: `proof/bek-people.limb-warns.txt`.

### Kuntilanak soft puppets (21 Dec 2026): close-up people, NOT stock slots
Jonny likes this film's style a lot (22 Dec 2026), except the hands. Drawn new for a film that is two people in close-up (stock shoulders and mitten hands were too stiff at k 300-450). Reusable by name; every file has a USAGE header.
- heads `../cast/kun-heads.mjs`: `girlHead` (12 expressions, yaw 0-180, plaits or loose hair) and `kunHead` (11 expressions, `turn` 0..1 = mother to ghost, one black eye, grey skin); hair `kun-hair.mjs` (side / back / forward / fall / curtain, strands lag). Colours come from `legend-kun-look.mjs` (KU.M / KU.E): another mother or girl = other colour keys + hair mode; face shape is fixed.
- hands `../cast/kun-hands.mjs`: thumb + four fingers, named poses, `handAt` lands the fingertip on a point. Too detailed for Jonny (22 Dec 2026): NOT for new films. Keep the poses and contact points, draw the hand simple (one silhouette, clear thumb, 3-4 short rounded fingers, no nails, no knuckle lines).
- bodies `../cast/kun-bodies.mjs`: girlBody / mamaBody / ghostBody at FIXED angles (sit, kneel, wall, walk, back; no free turn), and whole pairs with contact solved: `duoSit`, `duoSwap` (one combs the other), `duoWalk` (hand on the neck), `duoHug` (a tall figure folds round a child), `neckClose` (close-up of a nape). Clothes: kebaya, batik, child blouse; other clothes need new curves.
- creature: the ghost + wall shadow `../cast/kun-shadow.mjs` (bent / fingers / stride). Proofs: cast/kun-heads-proof.mjs, cast/kun-bodies-proof.mjs.

### La Sayona soft puppets (22 Dec 2026): a family of three + the woman, SIMPLE hands, NOT stock slots
Every file has its full usage in its header. Colours come from `legend-say-look.mjs` (SY.M; call `SY.mood()` first): another person = other colour keys.
- hands + arms for everybody `../cast/say-hands.mjs`: one clean mitten with a clear thumb (Jonny's simple hands), named poses that blend, `arm()` ends in a wrist the hand joins as one outline. FIRST CHOICE for soft puppets, replaces kun-hands.
- man ~38 `../cast/say-him.mjs`, woman ~35 `../cast/say-wife.mjs` (same head engine: every yaw 0-180, 8-12 expressions that blend, talk, tears, sweat), girl 8 `../cast/say-girl.mjs` (bunches swing after the head, blanket), rag doll `../cast/say-doll.mjs`.
- creature `../cast/sayona.mjs` (lovely face to skull with `true` 0..1, five long teeth from ONE counter, moth lace veil, jaw), reflections `../cast/sayona-glass.mjs` (mirror, side window, fog, coffee pot).
- ready framings: `legend-say-scene-a.mjs` `front(st)` (three heads in a car seen through the windscreen), `backSeat(st)` (from behind), `over(st)`.
## Doppelgänger family (22 Dec 2026): soft puppets, pick by name
Four people typed off one key image (rounder heads, big plain eyes, plaits). They do NOT mix with the stock bodies in
one video (other proportions and line). Use them for a warm, childlike family story; everything else = the stock cast.
| part | file | pick |
|---|---|---|
| girl, about 10 | `cast/dg-girl.mjs` `girlBody(pose, st)` + `dg-heads.mjs` `girlHead` | poses: `POSES` (stand, paneSit, run, tug, plead, handUp, cold, peek, back, hideIn, knockBack, palmProfile ...); other child: `colours: { ...girlCol(0), dress, dressS, hair, hairS, bow }`; `double: 1` = the pale twin without a light in the eyes |
| Mama, Papa | `cast/dg-parents.mjs` `mamaBody` / `papaBody` | poses in its USAGE header; `colours` as above; contact: `holdHands({ open, squeeze, away })`, `handOnShoulder`, `hug28` |
| shawl, hands | `cast/dg-shawl.mjs`, `cast/dg-hands.mjs` | `limb({ from, to, bend, hand: { pose } })` = one arm with sleeve and hand for any soft puppet |
| whole scene | `legend-dg-scene.mjs` `SC.scene(view, t, { cast, door, wreath, mirror ... })` | every layer in order, the mirror shows the SAME scene (no second drawing) |
| mirror, frost, wreath | `legend-dg-mirror.mjs`, `legend-dg-frost.mjs`, `legend-dg-wreath.mjs` | true reflection `dgMirror`, its back, a person behind the glass `behindGlass`; frost ferns; four candles that die one by one |
| house | bank set `schwarzwald-stube`, props `dg-*` | `sets/bank/doppelganger.mjs`, `props/doppelganger.mjs` |

### Dark River soft puppets (22 Dec 2026): close-up people, horse and coat, NOT stock slots
Palette `../../legend-dr-look.mjs`; every file has its usage on top. Hands: `../cast/dr-hands.mjs` (simple one-shape hands: hold, fist, reach, cup, clasp; palms cover the finger ends, so no scalloped outline).
- People: `dr-heads.mjs` (Gudrun, the sister; every yaw), `dr-gudrun.mjs` (poses, coat on / off, torn sleeve), `dr-sister.mjs`; the hug from behind, both role orders: `dr-hug.mjs`; the red coat with its states: `dr-coat.mjs`.
- Horse: `faxi.mjs` (side gallop, whole, leap, flank, ears, standing; no walk), rider seats and hoof times returned. Water that runs and drips: `dr-water.mjs`.
- Creature: `deacon.mjs` (head at every yaw with a skull behind the face, two states, body poses, hand out of snow / arm hole).
- Sets: `legend-dr-ride.mjs`, `-yard.mjs`, `-grave.mjs`, `-room.mjs`, ice and snow `-ground.mjs`; 30 views as numbers in `-plan.mjs`.

## La Tunda family (22 Dec 2026): soft puppets with SIMPLE hands, pick by name
Five people typed off Codex keys, Colombian / Ecuadorian Pacific coast, bright daylight look, mitten hands with a clear thumb
(the hand Jonny asked for). They do NOT mix with the stock bodies in one video. Colours come from `legend-tunda-look.mjs` (TL.M).
| part | file | pick |
|---|---|---|
| hands, arms | `cast/tunda-hands.mjs` | `hand`, `limb`, `handAt` (fingertip lands on a point), `HANDS` = the named poses; use these first for any new soft puppet |
| faces | `cast/tunda-heads.mjs` | `mamaHead`, `niloHead` (6), `luzHead` (10), `abuelaHead`, `godfatherHead`: free yaw, `EXPR`, mouth shapes from talk |
| children | `cast/tunda-kids.mjs` | `niloBody`, `luzBody`, `runPair`, `holdHands`, `holdFace`, `hugIn`, `backPair` |
| mother / copy | `cast/tunda.mjs` `mamaBody(pose)` | kneel, stand, wreath of nine arms, table; `arms` = how many and what each does |
| grandmother, man, animals | `cast/tunda-family.mjs` | `abuelaBody` + `bigDrum`, `godfatherBody`, `dog`, `crab` |
| creature only | `cast/tunda-leg.mjs`, `cast/tunda-roots.mjs` | whisk leg, mud foam, ten walking stilt roots under a skirt |
| whole scene | `legend-tunda-scene.mjs` `SC.stage(view, t, { cam, people })` | view, light, shadows and layers in order |

### The Red Envelope soft puppets (22 Dec 2026): close-up people, NOT stock slots
Same method as the Kuntilanak puppets (hand-cut curves in hh), every file has a USAGE header; pure functions, call `RE.resetIds()` + `RE.mood()` first (look `../../legend-re-look.mjs`).
- people `../cast/re-heads.mjs`, `re-hands.mjs`, `re-bodies.mjs`: Jun and Lin. Heads junHead / linHead / motherHead / fatherHead (named expressions, blends, tears, paper edge, braid); simple mitten hands with named poses, `limb` solves arm + hand to a grip point; bodies junBody / linBody, poses crouch, bust, stand, kneel, led, held, back, sit, throw, shield; whole pairs with contact solved: `duoHug`, `duoPropose`, `duoBack`, `duoTear`, `duoLast`.
- parents `../cast/re-parents.mjs`: motherBody / fatherBody, a couple of about 50, `parent(who, pose, st)` = body + head in one call.
- paper `../cast/paper-bride.mjs` + `re-paper.mjs`: Mei, the life-size paper doll (fold, unfold, crumple, burn, glide; stops of 3 f shiver, never moves like a person), and the paper look: `sheet`, `pleat`, `turn` (paper creeps over living skin), `ember` / `burnAway`, `scraps`.
- close-ups `../cast/re-closeups.mjs`: ring and hand close-ups laid out for the full frame (palmRing, hairLift, ringOn, creep, pull, burnBoth, ringFloor ...).
- props `../../legend-re-props.mjs`: oil lamp, envelope, fire bowl, ring (also hair lock, rice bowl, paper house, shoes, notes).

## The Selkie's skin soft puppets (22 Dec 2026, `cast/`, usage in each header)
- `sk-inga*.mjs` girl about 8, long gown, plaits (27 faces, 14 poses: in bed, pull, rim, under water, carried, from behind); `sk-mom.mjs` pale mother, long black hair wet / dry / floating, `dry` 0..1 cracks her skin; `sk-dad.mjs` red-bearded fisherman (reach, hammer, trip, asleep); `sk-hands.mjs` the shared simple mittens.
- `selkie-*.mjs` the skin: empty hanging face, pouring hide, the worn body, the jaw that opens on Mom's face; `sk-seals.mjs` human-looking seal heads (turn, open mouth).
### The Jiangshi soft puppets (22 Dec 2026): close-up people, NOT stock slots
Same method as the Red Envelope puppets, every file has a USAGE header; call `JS.resetIds()` + `JS.mood()` first (look `../../legend-js-look.mjs`, people move with their breath).
- people `../cast/js-heads.mjs`, `js-hands.mjs`, `js-bodies.mjs`: Sparrow (girl of 10: `hold` = cheeks full of air, `strain`, terror, crying), Mom (about 40, headband), the Walker (old man, straw hat); poses lap, slide, roll, stool, lie, feel; pairs `pairMouth` (hand over a mouth), `pairArms` (hug from behind)
- monster `../cast/js-dad.mjs` (+ `js-dad-head.mjs`): the dead father in three states (asleep under the paper, awake and loving, empty: split cheeks, hanging jaw, glowing throat, crouch `land`), `change(u)` = the turn, `jerk` = still, then 3-4 frames too fast
- breath `../cast/js-breath.mjs`: white clouds of living people, thread, ribbon that is drunk, throat glow; `puffs()` counts whose breath is visible
- props `../../legend-js-props.mjs`: paper strip (stuck, sucked in, peeled, burning), hand bell, paper lantern, frost flakes, splinters, landing dust.

## Teke Teke soft puppets (22 Dec 2026, `../cast/tt-*.mjs`, look `../../legend-tt-look.mjs`)

- Mika + Hana (two schoolgirls, 13), `tt-girls.mjs` (heads `tt-heads`, bodies `tt-bodies`, hands `tt-hands`): coat + boots or pullover + socks; poses stand, run, hug, sit, knees up, table; `girlsPair` = both under one scarf. Hana has three stages, `stage: 1..3` (alive, frosted, half monster).
- Grandma `tt-gran.mjs`: kneel, rise, walk off, stand; six faces; a shadow on a paper door.
- Scarf `tt-scarf.mjs`: a knitted scarf round one neck, round two, or handed across (`across`, u 0..1), swinging ends.
- Half a body on its elbows `tt-half.mjs` (Teke Teke + ghost Hana): prop, crawl, front, sill, table, climb; `plant` times for the sound; claws that open one after the other (`grip`), a white hand of frost (`frostHand`), a plastic sheet (`sheet`: hang, flat, slide, drag), a rope of shoes (`shoes`).
- Creature head `tt-teke.mjs`: any yaw, roll to 120, jaw to the collar bone, frozen grin.

## The Unquiet Grave's puppets and tools (22 Dec 2026), reusable with their own colours
- people `../cast/ug-heads.mjs`, `ug-bodies.mjs`, `ug-hands.mjs`: Tom (about 24, blond, waistcoat) and Nell (9, plait, shawl). `tomHead / nellHead` turn over every yaw, named expressions, tears; 16 Tom poses and 9 Nell poses (lie on a grave, kiss, give a coat, gate, crawl back, supper, bed from above and from the side, lantern, kneel ...); simple hands, `cover()` lays any hand on any mouth.
- the clay woman `../cast/rose-head.mjs`, `rose-body.mjs`, `rose-hair.mjs`, `rose-clay.mjs`: three stages from beautiful to hollow, the arched `hook`, the rising `low`; clay holes, cracks, flakes, roots, tears for anything made of clay; long hair modes hang / curtains / lie / sun / pillow / over on a real skull.
- close-ups `../cast/ug-closeups.mjs`: hand with a hole, stone top with onion and knife, fingers lifting off a mouth one by one, hands on a quilt.
- props `../../legend-ug-props.mjs`: iron lantern with separate glow, candle, onion, knife, bread, bowls.
- score `storyboards/series/legend/unquiet-grave/unquiet-grave-score.py`: plays any typed tune with recorded orchestra notes (VSCO 2 CE, CC0): fiddle, celli, tremolo strings, bass drum, gong; notes can be taken out of the tune.

### Dullahan soft puppets (22 Dec 2026): close-up people with SIMPLE hands
Drawn new the same way, hands as Jonny wants them (one shape, thumb, short round fingers). Every file has a USAGE header. Colours come from `legend-dul-look.mjs`.
- heads `../cast/dul-heads.mjs`: girl 10-12 (red braid), boy 6, grandmother (white braid); hands + arms `../cast/dul-hands.mjs` (`hand`, `handAt` lands the grip on a point, `arm`, `candle`, `cup`): start new films from these hands.
- bodies `../cast/dul-bodies.mjs`: `person(who, pose, st, head)` at fixed angles, pairs with contact solved: `earPair` (whisper), `pushPair` (into a chair), `underPair` (crouched), `clingPair`, `hugPair`.
- creature `../cast/dullahan.mjs`: rider without a head, his head on its hair rope (swings, looks, talks, laid on a chest), very long arm; black horse `../cast/dullahan-horse.mjs` (stand, gather, gallop).
- `../stillness.mjs`: rain, fire and a pendulum that stop dead in the air and start again. Proofs: cast/dullahan-proof.mjs, dul-heads-proof.mjs, dul-bodies-proof.mjs.

### Izanami soft puppets (22 Dec 2026): a hag, her crowd, a goddess and a husband, NOT stock slots
Soft puppets with SIMPLE hands (mitten + thumb; the hag: one silhouette, three long lobes with claws). Every file has a USAGE header; working calls with everyone in one picture: `storyboards/series/legend/izanami/proof/check-states.mjs`.
- hag `../cast/iz-hag.mjs`: `hag(pose, st)` (KISS, LOOM, SNIFF, GIVE, GAPE, GRAB, EAT, REACH, CROUCH, CRAWL, BOW, STAND), `hagHead` (jaw 0..1, white wet hair), `hagHand` (15 poses). Crowds (sleepers, eyes that open, a ring, a pour through a tunnel, a pile) `../cast/iz-hag-crowd.mjs`.
- goddess `../cast/iz-izanami.mjs`: `izanami(pose, st)`, face whole or broken open to a night sky (`broken`, `dark`); lightning snakes (asleep, wake, crawl, rear up, go home) `../cast/iz-snake.mjs`.
- husband `../cast/iz-him.mjs`: `him(pose, st)` with 20+ poses, eyes "blind" | "see"; mitten hands on any arm `../cast/iz-hands.mjs`; comb with teeth to break off, burning tooth, grapes, rice `../cast/iz-held.mjs`.
- a close hand: put lobes, thumb and palm in ONE path wound the same way (pose "cup"), or the palm shows as a disc on the fingers.

### La Lechuza soft puppets (22 Dec 2026): a giant owl with a woman's face, a girl, a baby, a grandmother, NOT stock slots
Every file has a USAGE header; everyone together: `storyboards/series/legend/lechuza-redo/proof/`.
- owl `../cast/owl2.mjs`: `owl(pose, st, head)`: bodies on the sill, in the yard, at a shutter; the head turns all the way round, hangs upside down, smiles, screams, breathes (chest, quills that rise). Wings that open, close like a gate, hide a moving bump `owl2-wings.mjs`; flight in three sizes `owl2-flight.mjs`; feather coats at any size `owl2-feathers.mjs`.
- girl of 11 `../cast/lz-luz.mjs`: `luz(pose, st, head)` with 20+ poses (candle, bolt, leap, kneel, arms in feathers, sit with a baby, shout out of a window), named expressions with blends, a plait that swings.
- baby of 10 months `../cast/lz-nico.mjs`: crawls (front, side, back), sits, pulls himself up, is held; one sock on or off. Grandmother `../cast/lz-gma.mjs`: slams shutters, bolts, whispers, ties and loses a knotted cord, holds a baby.
- simple mitten hands and arms with sleeves `../cast/lz-hands.mjs`, `lz-family-kit.mjs`.
- arms in a window or behind a shawl: show some sleeve under every hand, or the hands float (`shoutOut`, the cord close-up).

### Sandman soft puppets (22 Dec 2026): a long starved giant, two children in bed, owl children, NOT stock slots
Every file has a USAGE header; everything in one film: `legend-sm-scene-a.mjs`, `legend-sm-scene-b.mjs`. Moods (night | gold | cold | sack | sun) in `../../legend-sm-look.mjs`.
- giant `../cast/sandman.mjs` + coat `../cast/sandman-coat.mjs`: `sandHead` (jaw 0..1 = one tall black hole, back of the skull broken open, half in shadow), `sandBody(pose, st)` (ceiling, tiptoe, sit ...), `sandHand` (simple long hands), bare-vertebra neck, falling sand `sandStream`.
- girl of 9, boy of 5, young mother `../cast/sm-heads.mjs` + `sm-bodies.mjs`: big close heads with lids, lashes and mouths that talk; bodies tucked under a quilt, sitting, mitten hands with a sleeve.
- owl children in nightcaps `../cast/owl-children.mjs`: heads that turn 180 degrees, beaks that open; nest and window pictures `../../legend-sm-nest.mjs`.
- glass eyes, a sack with glowing eyes, the inside of a sack, a look up out of it with a hand coming down: `../../legend-sm-sack.mjs`.
- an arm that comes out from under a quilt: hand first, the sleeve joined from the first frame, the quilt's edge drawn over it, elbow on one side only.

### The Manananggal soft puppets (22 Dec 2026): close-up people, NOT stock slots
Same method (hand-cut curves in hh), USAGE header in every file; `MN.resetIds()` + `MN.mood()` first (look `../../legend-mnn-look.mjs`, five light moods lamp / deep / grey / pale / sun). Working calls of whole pictures: `storyboards/series/legend/manananggal/proof/pairs.mjs`.
- people `../cast/mnn-heads.mjs`, `mnn-hands.mjs`, `mnn-bodies.mjs`: Mateo (about 25) and his mother (about 60, embroidered blouse, checked skirt); poses kneel, drag, side, hug, ladder, all fours ...; `mix` moves arms round the shoulder.
- monster `../cast/mnn-tala.mjs` + `mnn-tala-head.mjs` (hunger 0..1 = lovely face, grin from ear to ear, jaw down, a thing in the throat) + `mnn-wings.mjs` (tattered wings: spread, fold, beat, `blanket()`, burn).
- feet `../cast/mnn-feet.mjs` (big readable feet in 3 views, `climb()` = one foot climbs onto another), `mnn-legs.mjs` (legs without a body, turn to ash), `mnn-petals.mjs`.
- props `../../legend-mnn-props.mjs`: anklet, salt bowl / sack / grains, ash heap, rolling smoke, oil lamp.

### Two Mouths soft puppets (22 Dec 2026): a couple and a neighbour, NOT stock slots
Same clean finish as the Kuntilanak film, with SIMPLE hands (one mitten shape + thumb, close-ups too). Every file has a USAGE header.
- wife + creature `../cast/two-mouths.mjs`: `wife(pose, st)`, `wifeHead` (tied, loose or smooth hair), `crownMouth` (mouth on the crown: open, lick, bite, talk) and the hair kit: `strand` with the verbs hang / search / hold / press / slide / scoop, `wrap` (hair carries a box or tub), `pour`, `fan`. The hair kit works for any long-haired figure.
- husband `../cast/tm-man.mjs`: `man(pose, st)` with 20+ poses (lies on a beam, wriggles, runs, hangs from a branch, sits at the hearth, sells from a back basket); `manHead`, `MAN_EXPR`. Neighbour `../cast/tm-granny.mjs`: `granny("pull" | "beside" | "folded", st)`.
- colours and six moods `../../legend-tm-look.mjs`; props (money box, rice bowls, knife, pot, tub) `../../legend-tm-props.mjs`. Proofs `../cast/two-mouths-proof.mjs`, `../cast/tm-people-proof.mjs`.
- mouth flaps: one opening per syllable, never faster than 0.17 s (3 flaps per 0.25 s made a big mouth's lips buzz at 30 fps).

### Toyol soft puppets (23 Dec 2026): a mother, a boy, close feet, NOT stock slots; the Toyol itself is never reused
Every file has a USAGE header; everyone together: `storyboards/series/legend/toyol/proof/`.
- mother `../cast/ty-mama.mjs` (lying in three views, at a table, scraping a pot, coughing) with `ty-mama-head.mjs`; boy `../cast/ty-adi.mjs` (in bed, side sleep, chest, kneeling at marbles, throwing himself on a jar) with `ty-adi-head.mjs`; both also on the movement base: `makeMama`, `makeAdi`.
- feet `../cast/ty-feet.mjs`: one bare foot close from the front, the side, from above (own ten toes), with drops or dried dots.
- monster `../cast/toyol*.mjs` (front, side, on its belly, shadow, folding into a jar).
- places and things: stilt house `../../legend-toy-house.mjs` (22 views, day, lamp, moon, rain), jetty + deep water `../../legend-toy-jetty.mjs`, jar, coins, rolling marbles, patched blankets, lamp, stove `../../legend-toy-props.mjs`.

## Only in the mirror soft puppets (23 Dec 2026, `../cast/bd-*.mjs`, look `../../legend-bd-look.mjs`)

- Taxi driver (45, moustache) `bd-driver.mjs` + `bd-driver-head.mjs`: at the wheel from the front, profile, from behind, bust, standing at the car; one free arm (towel, eyes), reaching hand; 15 faces.
- Daughter (7, paper crown) and the young woman (white dress, wet hair, one root forearm) `bd-women.mjs`: phone picture, sitting, waving, lying far off, standing with an open hand.
- The White Lady `bd-lady*.mjs` = this film's own monster, not for reuse.
