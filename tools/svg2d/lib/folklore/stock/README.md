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
