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

