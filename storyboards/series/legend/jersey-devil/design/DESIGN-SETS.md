# The Jersey Devil: sets, props, light, cameras (Opus, 11 Dec 2026, STORY v2, 29 shots)

Recipe A, svg2d, Lechuza look, ONE set. People and the Devil (incl. the bundle and his shadow): Fable
(`design/DESIGN.md`). No front grass, frame sharp (no depth of field), no lettering, no radial glow, never crime code.
A poor but loved 1735 cottage: whitewash, herbs on the beams, a quilt someone sewed, the rag rug, swept boards.

## 0. Reuse first (cost): one bank set, no new place
**S1 = bank `rawhead-room`** (`tools/svg2d/lib/folklore/sets/bank/rawhead.mjs`, video libs `legend-rawhead-*.mjs`).
Its plan already has everything the story needs: room 480 x 400 x 225 cm (x east, y south, h up, origin inner NW);
HEARTH on the E wall (breast x 430-480, y 120-300, opening y 150-260 h 100, FIRE_AT [458, 205, 20]); BOX BED in the
SE corner (x 300-470, y 318-398); WINDOW in the S wall (x 190-250, h 95-150, 4 panes); YARD DOOR in the S wall
(x 40-120, h 0-180, hinge E, opens inward); stairs to the loft on the N wall (the other eleven children sleep up there:
never shown); dresser, rocking chair, stool, rag rug (360, 292), herbs. Draw it by name; never copy video code.
Bank options used: `fire` (0..1 flame level), `winEve` (window light; here it is storm light), `yard` (door open 0..1,
here always 0), `threat`, `p` (push), `seed`.

| from | what | use |
|---|---|---|
| bank `rawhead-room` | the room, hearth + flame, box bed + quilt, window, yard door, dresser, chair, rug | every shot |
| `legend-glory-sets-house.mjs` | `barPose()` (drop + bounce), the lintel HORSESHOE drawing at `horseshoe`, B1 `bucket()` | bar 18-20, horseshoe 8/18/20/23, bucket 20-22 |
| `legend-rawhead-props.mjs` | `jug()`, `flame()` style for embers | dresser dressing |
| prop shelf `props/index.mjs` | a hammer if one exists (else add `jd-hammer` to the shelf) | 8 |
| stock `layers.mjs` | `headInBed()` (Mother's head on the pillow under the quilt) | 2, 10 |

**New, all as bank/shelf entries (never video-folder code):** (1) door hardware on the yard door: two bar brackets +
the bar (130 x 7 x 6) + a nail at the lintel centre for the horseshoe (hangs points up; `slip` 0..1 drops it 6 cm and
tilts 25 deg, `swing` deg); (2) a wooden SHUTTER on the window, inside, hinged W, slatted (5 slats, 1 cm light gaps);
(3) hearth states: `embers` (glow bed, no flame), `flare` (flame up the flue), `wet` (black, steam column 2 s then
wisps), `ash burst` (grey puff from the opening, 0.6 s); (4) particles: soot snow (from the flue mouth, slow), ceiling
dust (from the boards, shot 10), sparks; (5) storm: rain streaks on the window panes, LIGHTNING = a 3-frame white-violet
flash through the window and the shutter slats + a far pine silhouette seen through the panes; (6) the empty knitted
blanket on the boards (Fable's bundle, unwrapped state). Prop shelf adds: `jd-horseshoe`, `jd-bucket` (if B1's can't
be held), `jd-hammer`, `jd-logs` (two split logs). Set bank adds: `rawhead-room` new views below + options `shutter`,
`storm`, `hearthState`, `doorBar`, `shoe`.

## 1. Light timeline (one table; the hearth is the only warm source)
| t | hearth | window / storm | mood (threat 0..1) |
|---|---|---|---|
| 0-7.4 | low fire 0.45 (gold), the shadow source | lightning at 0.0 and 2.4 | 0.6 |
| 7.4-9.2 | embers burst, sparks, then embers 0.25 | rain | 0.8 |
| 9.2-16.4 | embers 0.25 | rain, one far flash | 0.5 -> 0.6 |
| 16.4-24.2 | logs: fire 0.85 roar (warm relief) | rain | 0.4 (relief) -> 0.7 on the hooves |
| 24.2 | flare 1.0 then logs fall: embers 0.3 | | 0.8 |
| 26.4-30.4 | embers 0.3 | LIGHTNING behind his face 26.4, 27.6 | 0.9 |
| 30.4-46 | embers 0.3 -> 0.2 | shutter shut: slat bands of cold moon (0.35) on bed + floor | 0.5 (lullaby) -> 1.0 at the door |
| 46-62.6 | wet: OUT. steam lit by the slat bands | slat moon 0.4 + a flash at 51.6 and 54.6; his ember eyes are the only warm points | 1.0 |
| 62.6-end | out | slat moon 0.4 | 0.85 (tender but wrong) |
Night luminance: mean 22 %+ every frame (25-40 % in the first 8 s). After the fire is out the room lives on the slat
bands, the steam and pale whitewash: never an empty black field. Fire pools on the floor under people (`light.mjs`
floorPool), never a shape over a face. The shadow in shots 1-2 is cast by FIRE_AT onto the S wall west of the bed: the
builder projects Fable's silhouette from FIRE_AT through the bundle onto the wall plane (y 400) so it moves with it.

## 2. Views (rawhead-room plan, `RS.cam` V(pos, yaw, pitch, focal) like the bank's own; numbers are starting points)
| view | shots | camera | sees |
|---|---|---|---|
| JD-BED (frame 0) | 1 | (280, 170, 105) looking S-SE, focal 1000, push 1000-1080 | girl kneeling on the bed's W end holding the bundle out, Mother's head on the pillow, the S wall with the window and the big shadow, hearth glow right edge |
| JD-MOTHER | 2, 9 | (330, 300, 80) looking SE at the pillow, focal 1500 | Mother's face to the wall; the shadow's head and wings above her |
| JD-BUNDLE | 3, 4 | low (300, 330, 60) looking up S, focal 1100 | bundle in her hands, then he bursts up over her: wings fill the top |
| JD-HEARTH | 5, 11, 22, 23, 24 | low (300, 210, 40) looking E into the opening, pitch +15 (the flue mouth in frame) | embers, sparks, flare, steam, ash burst, him dropping in |
| JD-FLOOR | 6 | (380, 250, 60) looking down SE, pitch -30 | the empty blanket in soot snow, Mother on the bed behind |
| JD-DOOR (new wall) | 8, 16-21 | (240, 230, 110) looking SW at the yard door | door, bar, horseshoe nail, the girl hammering; Mother walking in from the right; the hearth + bucket in the back of shot 20 needs the reverse: |
| JD-DOOR-REV | 20, 21 | (100, 340, 100) looking NE | the girl against the door in front, Mother at the hearth lifting the bucket behind (sharp) |
| JD-GAP | 19 | floor level (80, 330, 8) looking S at the door bottom | the 3 cm gap under the door, firelight line, two hooves |
| JD-WINDOW | 12, 13, 14 | (300, 330, 95) looking SW at the window + pillow, focal 1400 | his face on the 4 small panes, Mother's face and rising hand; the shutter swings in (14) |
| JD-ROOM | 10, 15, 25-28 | bank `roomNW`-like wide from the NW corner, focal 900 | the whole room: bed, hearth, door, rug: the climax staging |
| JD-LAP | 29 | (360, 250, 70) looking SE, focal 1500, push | Mother on the rug by the hearth, his head in her lap, the girl's hand + horseshoe at frame left |
Staging marks (plan cm): girl on the bed W end (320, 355); Mother's pillow (330, 370); horseshoe nail (80, 400, 182);
Mother kneels for him at (330, 250) on the rug; he lands in the hearth opening at (455, 205); the girl stands between
at (370, 235) facing E. Shot 17: Mother stands at the bed, CUT, she is at the door (no 3 m walk on screen: walkTo
needs 3.6 s+).

## 3. Shared pieces more than one shot uses (build ONCE as lib helpers before any slice)
1. The hearth state machine (`fire`, embers, flare, wet + steam, ash burst, soot snow): shots 1, 5, 6, 8, 11, 20-24.
2. The door: bar in/out/half (`barPose`), horseshoe on its nail with `slip` + `swing`, the gap line under the door:
   shots 8, 16-21, 23.
3. The window + shutter + rain + lightning: shots 1, 2, 12-14, then the slat bands in 15-29.
4. The knitted blanket (bundle, burst, empty on the floor, held, wrapped round his head): Fable owns its look; one
   prop helper with states, shots 1-6, 8, 15, 28-29.
5. The cast shadow projector (shots 1-2) and his floor shadow from the slat bands.

## 4. Director overrides after Fable's DESIGN.md (hh = 25.5 cm)
- Ceiling: the room is 225 cm (8.8 hh), lower than his upright 9.6 hh: he never stands fully upright indoors; he rears
  to ceiling minus 0.4 hh (8.4 hh) with his horns brushing the beams (dust falls). Keep the room height: the low
  beams make him bigger.
- Hearth opening (y 150-260, h 100 = 4.3 x 3.9 hh) and the throat 1.6 hh (41 cm) match Fable's ask; keep them.
- Window glass: 4 panes in 60 x 55 cm; his face (muzzle 1.3 hh) fills two panes: he can only look.
- Door bottom gap 6 cm (0.25 hh) for shot 19.
- Horseshoe nail at 182 cm is out of the girl's reach: she stands on the three-legged STOOL (moved to the door, (95, 360)
  in shot 8 and left there); shot 8 hammer and shot 23 rip-off are inserts on her mitten hands + the stool top.
