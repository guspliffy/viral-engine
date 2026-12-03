# Banshee: sets, props and light (director / Opus design spec, 3 Dec 2026)

People, the Banshee and their own props (silver comb, iron tongs, Granny's wooden comb): DESIGN-PEOPLE.md (Fable). Shots:
STORY.md (locked 3 Dec 01:41 Berlin). Builder types this in; nothing here is optional.
New lib: `tools/svg2d/lib/legend-banshee-sets.mjs` (prefix BS), on the pattern of `tools/svg2d/lib/legend-tiktik-sets.mjs`
(branch legend-tiktik; on main once #438 merges) and `legend-mexico.mjs`: `mood(threat)` blends a MOODS table, `sky()`,
`room()` returning `{ back, light, front }`, `grade()`, `vignette()`, `resetIds()`. Import `P, n, ns, mix, lerp, clamp, ease,
tr, hash, INK, W, H` from `legend.mjs`. World units = metres. Look up names in `docs/API.md` / `tools/vocab.mjs` before grepping.
Ink outlines 3 px, flat fill + one shade, seeded wobble on long edges (hash), gradients only in light pools, sky and mist.

## Light and colour (one MOODS table, threat -1..1)
| key | warm (-1) | calm night (0) | threat (1) |
|---|---|---|---|
| sky0..sky4 (top->horizon) | #2a1a4a #6a2f7a #c0507a #ff8a5a #ffc070 | #0b0a2a #22205e #4a3a8e #8a4a9a #c0688a | #04081a #0c1a40 #183a62 #2a5a78 #4a8a90 |
| moon | #fff0c8 | #fff4dc r 140 px | #e8fff8 (cold) |
| whitewash (walls in, out) | #ffe0b0 | #b8a0c8 | #5a6a90 |
| whitewashS | #d09a70 | #6a5a8a | #2a3560 |
| stone (hearth, walls, stile) | #c08a6a | #6a5a7a | #34405a |
| stoneS | #8a5a4a | #3a3050 | #1a2238 |
| thatch | #e0a050 | #8a5a5a | #3a4a50 |
| thatchS | #9a6030 | #4a3040 | #1a2630 |
| wood (dresser, beams, chair) | #b0603a | #6a3a3a | #3a2a3a |
| fire key (turf fire) | #ffb040 | #ff9a30 | #ff6a2a (low, red) |
| cold rim (moon) | #ffd8b0 | #8ac8ff | #b0fff0 (sickly: she is near) |
| grass/field | #6ab05a | #1f3a5a | #10303a |
| mist | none | #a8a0d0 at 0.25 | #c8f0e8 at 0.35 |
DAY table (stile, shots 6-9): overcast grey-green, NOT dull: sky #c8d8d0->#f0e8d0, grass #5aa04a/#2f6a3a, stone #a8a8a0/#6a6a70,
mist #ffffff at 0.45, the silver comb the brightest thing. MORN table (shots 38-39): pale gold, sun shaft #ffe0a0 through the
window, whitewash #fff0d8, shadows #a07a8a.
Night rule (guide A8): mean luminance 22-40 %, >= 25 % in the first 8 s; near-black <= 30 %; the fire pool ~260 px at 2:1;
the Banshee always against a paler patch (moon, mist, fire-lit glass) with a 3-4 px cold rim. Inside = warm, outside = cold:
the window glass is the line between them.

## SET 1: THE COTTAGE, one room (shots 1-2, 4-5, 10-12, 14-25, 27-39)
Room box: x -2.6..2.6, floor Y 0 (flagstones), back wall Z 4.8, low ceiling: two dark beams across at Y 2.3, thatch underside
between them (thatchS, straw strokes).
- Back wall, left: the HEARTH, a wide stone fireplace X -2.4..-0.9, opening 1.1 x 0.9 m, turf fire (glowing bricks of turf, low
  flames, param `fire` 0..1 and `gutter` 0..1), a black kettle on a crane, a crook; on the hearth stone the IRON TONGS stand
  propped (Fable draws them; place at X -1.0, Y 0, Z 4.5) and a turf basket. Smoke-darkened stone above the opening.
- Granny's ROCKING CHAIR by the fire at X -1.2, Z 3.6, angled 30 deg to the window; a knitted blanket over its back; param
  `rock` (angle). In shot 38 it rocks by itself, empty, with Granny's shawl folded on the seat.
- Back wall, middle: a wooden DRESSER with blue-and-white plates on its shelves (6 plates, 4 cups on hooks; the cups rattle in
  shot 15: param `rattle` 0..1, 2-3 px jitter seeded), a Saint Brigid's cross of rushes on a nail above it.
- Right wall: Nora's BOX BED (an enclosed wooden bed in a recess) X 1.2..2.6, Y 0..0.55 mattress, Z 3.0..4.6, with a red-and-
  cream patchwork quilt (5 colours #c0303a #f0e0c0 #3a6a8a #e09a3a #6a4a7a, stitch dashes), a flat pillow.
- THE WINDOW: directly above the bed in the right wall, deep stone recess. NUMBERS (director confirms Fable's, DESIGN-PEOPLE
  rule 0): glass 45 wide x 55 high, bottom edge at Y 1.00; inner sill top Y 0.97, 40 cm deep; mattress top Y 0.55; eaves Y 2.05;
  rocking chair seat 0.42 / arms 0.64 / back 1.08; stile top stone 0.78. ONE clear lower pane (45 x 38) where her face goes,
  two small panes above it: no glazing bar ever crosses her eyes or mouth. The casement opens inward on the left hinge;
  gap 10 cm in shots 17-21, dragged to 18-20 cm by the yank in 21-22; an iron LATCH (a hook) mid-frame. Params: `open` 0..1 (0 shut, 0.12 = the
  crack fingers come through, 0.3 = the tongs gap), `latch` 0..1 (lifting by itself), `fog` 0..1 (her breath on the glass),
  `streaks` 0..1 (wet finger streaks), `face` (the Banshee layer goes BETWEEN outside sky and glass, glass drawn over her with
  a 0.12 white reflection band + the fire's reflection). Deep sill: a candle in a jar (lit until shot 17, `candle` 0..1), later
  the silver comb (shot 39). Through the glass: the field, the stone wall and the mist (Set 3 small).
- Floor: grey flagstones, worn, a rag rug by the bed, a three-legged stool, a bucket.
- Light states: `night-calm` (threat 0, fire 1, candle 1), `night-threat` (threat 0.8, candle out after 17, fire guttering,
  cold rim on), `relief` (shot 25: threat 0.2, fire back up, warm), `silence` (shots 31, 37: threat 1, fire low red),
  `morning` (MORN table, sun shaft from the window across the empty chair, dust motes).

## SET 2: FRAME 0 composition (shot 1, inside Set 1)
Camera inside, low, looking at the bed corner and the window over it. Window big in the upper right: the Banshee's face pressed
to the glass fills ~30 % of frame height (subject centre 35-55 % from top), white hair spread across the panes, moon behind her
as the pale patch, cold rim. Below-left, Nora in the box bed, firelit warm, eyes wide, facing camera, NOT turned to the window;
her hand under the pillow with the silver comb glinting (one highlight). Brightest area = her face on the glass. Camera pushes in
6 % over 2.4 s (ease inOut). Motion onsets: jaw starts dropping 0.4 s, hair drifts always, fire flicker always.

## SET 3: EXTERIOR at night (shots 3, 13, 26 through the window)
The whitewashed cottage, low, thatched (thick rounded thatch, rope netting with stones on it), one deep-set lit window (warm
#ffb040 glow), a half-door; dry-stone walls running off into a field; a lone hawthorn tree, bent; the big moon; ground mist in
bands (param `mist` 0..1, slow drift). Shot 3: the tall grey figure at the window (Fable's pose), her hair reaching the ground.
Shot 13: camera wide on the house, her shape gliding past each window in turn (house has 3 windows on this side: param
`passes` 0..3). Shot 26: seen through Set 1's window: a pale still shape far across the field in the mist (40-60 px).

## SET 4: THE STILE in day mist (shots 6-9)
A stone stile (three flat stones stepping over a dry-stone wall) in a green field, ferns and foxgloves at its foot, a small
stream with flat stones and rushes 8 m behind, mist hanging over the water. Shot 6 insert: the top step close, the silver comb
lying on wet moss, long white hairs in it. Shot 8: the stream behind Nora, the woman sitting on a stone by the water, back to us
(Fable's pose). Shot 9: the stile empty after Nora walks off, then the wet white hand gripping the top stone (hand >= 140 px).

## SET 5: YOUR STREET, today (shots 40-42)
A modern town street at night after rain: wet black-blue pavement with streetlight reflections, a sodium-orange streetlight
(#ffb060 pool) above, terraced house fronts with one lit window, parked car edge, a bin. POV low: your trainers walking (two
simple shoes, lit), then stopping. Shot 41: the silver comb on the wet pavement in the streetlight pool, long white hair in a
puddle. Shot 42: camera stays; far down the street, beyond the last streetlight, a pale shape in the dark (60 px, rim lit), the
crying starts; cut. Never near-black: mean luminance >= 22 %.

## Props (Set side)
turf fire + kettle + crane; candle in jar (lit, blown out with a smoke curl); dresser with plates and rattling cups; Saint
Brigid's cross; rocking chair with blanket and folded shawl; patchwork quilt; bucket, stool, rug.

## Three details out of love
1. The Saint Brigid's cross over the dresser (Irish house protection), it swings slightly when the latch lifts.
2. The candle on the deep sill: its flame leans toward the window gap each time she is close, and it blows out in shot 17.
3. Granny's knitting (a half-done red scarf for Nora) left on the chair; it is on the folded shawl in the empty chair at dawn.

## Sheets the builder renders (scene `tools/svg2d/scenes/banshee-sheet.mjs`)
To /mnt/project-files/videos/folklore-legend/banshee/design/: `sets-sheet-v1.jpg` (each set in each light state), `frame0-set-v1.jpg`
(Set 2 without people), `props-v1.jpg`, `phone-v1.jpg` (all stills 360x640, mean luminance printed BELOW each cell).
