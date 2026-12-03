# Krampus: sets, props and light (director / Opus design spec, 3 Dec 2026)

People and the creature: DESIGN-PEOPLE.md (Fable). Shots: STORY.md (locked v2). Builder types this in; nothing here is optional.
New lib: `tools/svg2d/lib/legend-krampus-sets.mjs` (prefix KS), on the pattern of `legend-perchta-sets.mjs` (CAM table,
`room(cam, t, st)` functions returning SVG, `defs()`, `grade()`, `vignette()`, `resetIds()`). Look up names in
`tools/svg2d/API.md` first. REUSE by import, never copy: `P, n, mix, lerp, clamp, ease, hash, INK, W, H` from `legend.mjs`;
`windowPanes`, `chain` from `legend-perchta-sets.mjs`. Ink outlines 3 px, flat fill + one shade, seeded wobble on long edges.
MUST NOT look like the Perchta house (same region, posted days apart): Perchta = slate-blue bedroom, green heart door, orange
kitchen with green stove. Krampus = DARK TIMBER (near-black brown larch), RED-VIOLET night, white-and-blue tiled stove,
red-check cloth, carved balcony, no heart cut-outs anywhere (use carved edelweiss/sun-wheel rosettes).

## Light and colour (one MOODS table, threat -1..1)
| key | warm stube (-1) | night (0) | threat (1) |
|---|---|---|---|
| sky0..sky4 (top->horizon) | (n/a) | #120a2e #2e1658 #5c2378 #9a2f72 #d9577a | #08061c #1c0d3e #3a1450 #6a1a4a #9a2a4a |
| moon | | #fff2d8 r 160 px | #ffe6c8, red halo #ff6a5a at 0.18 |
| timber (walls, beams) | #8a4a2a | #3a2230 | #22141e |
| timberS | #5a2e1c | #241420 | #140a12 |
| plaster/snow | #fff0dc | #c8b8f0 | #9a86d0 |
| snowS | #f0c8a0 | #7a64b8 | #4e3a8a |
| lamp key | #ffb040 | #ff9a30 | #ff7a24 (gutters 0.6) |
| cold rim | | #9ab0ff | #ff4a5a (EMBER RED: the Krampus is near) |
| pines | | #1a1840 | #0e0a24 |
Morning table MORN: sky #ffb4a0 -> #ffe4b8, snow #fff4f0 / shade #f0b0c0, timber #7a4a3a / #4e2a24, pines #3a3a6a.
Night rule (guide A8): mean luminance 22-40 %, >= 25 % in the first 8 s; near-black <= 30 %; one warm lamp pool 2:1; the dark
Krampus always against a paler patch (moon, lamp-lit plaster, snow) with a 3-4 px rim (cold rim at threat 0, ember red at threat >= 0.7).

## SET 1: CUTAWAY farmhouse (FRAME 0, shot 1)
A dollhouse section through a two-storey Alpine farmhouse under a big moon (moon upper left, 160 px, behind the snowy roof).
- Top 12 %: night sky + snowy roof in section (40 cm snow cap, icicles 8, seeded lengths).
- Upper floor (frame Y 14-48 %): LEFT half = Leni's room (bed against the left wall, Leni lying with face toward camera, lamp
  pool on the plaster wall, a small window with frost, a crucifix corner shelf), her door on the right wall of the room with a
  bright light strip under it; RIGHT half = the stair landing.
- Stairwell (frame Y 30-82 %, right half): a steep open wooden staircase rising from lower right to the upper landing, 13 steps,
  the cowbell hung on the newel post. The Krampus climbs it on all fours (Fable's pose), its silhouette >= 30 % of frame
  height, horns against the lamp-lit plaster of the stairwell wall (pale patch), the chain trailing down 6 steps behind it.
- Lower floor (82-94 %): the stube ceiling beams and the top of the tiled stove glowing; ground + snow at the bottom 6 %.
- Camera: centred on the line between the Krampus's head and Leni's door; push in 6 % over 2.4 s (ease inOut). Motion
  onsets: one step 0.4 s (hoof lands, chain slides one step), Leni's eyes 0.4 s, lamp flicker always.

## SET 2: LENI'S ROOM + DOOR GAP (shots 2, 4, 5, and 20 from her doorway)
Room 3.6 x 3.0 m, sloped ceiling with 4 dark beams; bed with a red-check feather duvet (#c8283a / #fff0dc, 6 cm checks) and a
big square pillow; bedside lamp (fabric shade, warm pool). Door: plank door with a carved sun-wheel rosette, iron latch.
DOOR GAP close (shots 4-5): floor-level camera, door bottom edge across the frame at Y 46 %, the light strip under it 3 cm tall,
warm #ffcf80 from the hall; params `hoof` 0..1 (enters the strip from the right, stops at 0.5, leaves left at 1),
`frost` 0..1 (white crystals spread from the gap across the floorboards toward camera, seeded branches), `shadow` (two leg
shadows cut the light strip).

## SET 3: STAIRS low (shot 3)
Camera at step height looking up the staircase: 8 steps rising into the dark, worn edges (lighter centres), the banister on the
left, the cowbell on the newel. The chain end slithers up the steps link by link: param `chainUp` 0..1 (the free end climbs 4
steps, catching on each edge with a small hop), nobody holding it. Lamp light from the landing above (pool at the top).

## SET 4: UPSTAIRS HALL (shots 20-31)
Long narrow hall, 5.5 m deep, camera from Leni's door looking along it: low ceiling with a thick crossbeam at 2.25 m (the
Krampus's horns scrape it: params `scrape` adds 6 wood-dust flecks + a pale scratch line), plaster walls between dark timber
posts, a runner rug (red/blue stripes) on the floorboards, a small holy-water font by the parents' door, a window at the end
(moonlight square on the floor, the cold patch the Krampus stands against). Three doors: Leni's (camera side), Fini's (middle
right, his crayon drawing pinned on it: a yellow sun, a stick family of 4, a brown dog), the parents' (far end, closed).
Light: one hall night-light (small amber wall lamp, pool 200 px) + the moon square. Lights states: `night` (threat 0.6),
`attack` (threat 1, ember rim), `held` (shot 31: the two faces in the lamp pool, everything else dark violet).

## SET 5: FINI'S ROOM (shots 24, 26 background)
Small room, bed under a slanted ceiling, Fini asleep with a knitted rabbit; a star night-light (#ffe08a) on the bedside chair;
a wooden toy horse; the door opens from the hall side, the Krampus's horned shadow falls across the bed (param `shadow` 0..1).

## SET 6: FRONT DOOR + STUBE (shots 6-12; warm, MOODS -1)
Downstairs entrance hall opening into the stube: the heavy front door (studded planks, iron ring) bursts open on the night lane
(snow blowing in: 30 flakes, seeded); inside: the tiled stove (white tiles with blue painted rosettes, a bench round it), a
corner table with a red-check cloth, the Herrgottswinkel corner (crucifix + dried flowers), a gold-painted birch rod (Rute)
hung on the wall by the door with a red ribbon, an Advent wreath with ONE candle lit on the table, a coat rack with small
boots. Grandma's vase: an EMPTY spot on the shelf (a pale dust-free ring where it stood) + the glued shards in a bowl beside
it (plant for the lie). Shot 9 (viewer sees first): through the open door over Nikolaus's shoulder, the snowy lane and the
pine edge at Z 25; between two trunks a tall horned outline (60 px) and two pinpoint eyes (#ffd0a0 glow 6 px) for 1.2 s.

## SET 7: WINDOW + LANE (shots 13-19)
Inside view: Leni's frosted window (frost pattern on the panes, `wipe` 0..1 opens a clear circle 40 % of the pane), and the
outside through it: the village lane in snow, 4 lantern posts (#ffb040 pools), the procession small in mid-distance
(Nikolaus + 2 chained costume Krampuses, 90-120 px tall), the pine edge behind; the third Krampus (160 px) steps out of the
pines where the eyes were (same X as shot 9), its chain drawing a line in the snow (param `trail` 0..1, the line is a 4 px
dented groove with a shade edge). Shot 16: it turns its head too far toward camera, eyes glint. Shot 18: the same lane EMPTY
(Papa's view). Shot 19: tilt/push down: the groove curves off the lane across the yard and ends at their front door step
(the door seen from above at frame bottom).

## SET 8: FRONT STEP + YARD (shots 32-39)
The house front at night from the yard side: the front door open (warm light spilling), 3 stone steps with snow, Leni on the
top step in a blanket; the chain runs down the steps and 3 m across the snow to the Krampus crouched by a woodpile; beyond,
the pine forest edge and the moon (param `moon` 0..1 sinks behind the pines for shot 37). Light: door spill (warm, 2:1) +
moon; the Krampus's steam catches the door light. MORNING version (shots 38-39, MORN table): same set, pink-gold, Papa in
the doorway; the chain lies across the snow to the open empty iron collar (Fable's prop); hoofprints (cloven, paired, 14,
seeded stride, getting smaller) lead from the collar into the forest; a church tower far off in the valley.

## SET 9: PARENTS' ROOM (shot 35)
Dark bedroom, Mama asleep facing the wall, the window above the bed DARK (no light, so "the voice came from the doorway"
cannot be her), moonlight on the duvet; one beat, 1 s.

## SET 10: YOUR DOOR (shots 40-42)
A modern apartment hallway at night from inside: a white front door with a peephole, a shoe rack, a coat on a hook, a
small light-switch glow (#a0c8ff); bells and chains outside (sound only). Shot 41: the peephole view = fisheye circle
(radius 46 % of width, barrel distortion, dark vignette) onto a snowy street: a Nikolaus holding TWO chains, THREE Krampuses.
Shot 42: floor level, the gap under the door; a free chain end slides in toward camera (param `chainIn` 0..1, 60 cm of
chain, the end link biggest at 0.9), then cut. Mean luminance >= 22 %.

## Props sheet (hero size, one sheet)
the chains (dark iron #3a3440, rust #8a4a2a highlights, oval links 6 x 4 cm, sag as a catenary; held end in a simple fist);
Nikolaus's golden book (red leather, gold corners, gold page edges) and staff (crozier: gold spiral top); the costume cowbells
(brass) vs the real Krampus's rusty bells (black-green); the wicker basket (Kraxe: woven willow, two leather straps, mitten
snagged red #e03a3a with a white snowflake knit); birch rod with red ribbon (costume) and the gold-painted Rute on the wall;
the glued vase shards in a bowl; Leni's plaster (beige #f0c8a0 with 2 dots); the open empty iron collar (rusted, hinge,
broken pin) in snow; hoofprints.

## Sheets for the self-check (render, then look before anyone else does)
set sheet (every set in each light state, 360x640 phone cells), frame0-set full size, props sheet, cast-in-sets after Fable's
people exist (Leni in bed set 1; Krampus in hall set 4; step set 8). Measure and write next to each: mean luminance, near-black
%, subject height % of frame.

## Three details out of love
1. Fini's crayon drawing on his door: the stick family of four, and in the corner a scribbled black horned figure (he drew
   the Krampus after the visit), readable only on a second watch.
2. The Advent wreath has ONE candle lit (it is 5 December, the first week): the flame bends toward the open front door when
   the Krampuses come in.
3. A pale ring in the dust on the shelf where Grandma's vase stood, next to the bowl of glued shards: the lie in one image.
