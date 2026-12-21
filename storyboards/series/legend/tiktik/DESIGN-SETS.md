# Tiktik: sets, props and light (director / Opus design spec, 2 Dec 2026)

People and the creature: DESIGN-PEOPLE.md (Fable). Shots: STORY.md. Builder types this in; nothing here is optional.
New lib: `tools/svg2d/lib/legend-tiktik-sets.mjs` (prefix TS), built on the pattern of `tools/svg2d/lib/legend-mexico.mjs`
(the Lechuza video, the "first look" this channel returns to): `mood(threat)` blends a MOODS table, `sky()`, `room()` returning
`{ back, light, front }`, `grade()`, `vignette()`, `resetIds()`. Import `P, n, ns, mix, lerp, clamp, ease, tr, hash, INK, W, H` from
`legend.mjs` and `saltLine`, `saltJar` from `legend-mexico.mjs` (reuse, do not copy). World units = metres; camera `c` as in legend.mjs.
Ink outlines 3 px (`INK`), flat fill + one shade, seeded wobble on long edges (hash), no gradients except the light pools and sky.

## Light and colour (one MOODS table, threat -1..1)
| key | warm (-1) | calm night (0) | threat (1) |
|---|---|---|---|
| sky0..sky4 (top->horizon) | #3a1f6a #7a3a8f #d0608a #ff9a6a #ffd08a | #0d0b2e #24206a #5a3a96 #a04f9a #e0708a | #050a1e #0e1f4a #1a3f6a #2a6a7a #3a8a80 |
| moon | #fff0c8 | #fff4d8 r 150 px | #e8fff4 |
| bamboo (walls, posts) | #e0a050 | #b0606a | #3a5a70 |
| bambooS | #a05a3a | #6a3a6a | #1f3550 |
| nipa (roof leaves) | #c8803a | #8a4a6a | #2a4a5a |
| nipaS | #8a4a2a | #4a2a5a | #142a3a |
| room key (lamp) | #ffb030 | #ff9a24 | #ff7a24 (dimmer) |
| cold rim (moon) | #8ad0ff | #6ab8ff | #5affd0 (sickly teal: the Tiktik is near) |
| foliage | #2f8a5a | #23346a | #0f3a40 |
Day porch uses its own DAY table: sky #ffd27a->#ff9a4a, bamboo #f0b860/#c07a40, nipa #e0a050/#a0602a, foliage #4ab86a/#2a7a4a, shadows #b05a6a.
Morning gate: MORN table: sky #ffb0a0->#ffe0b0, bamboo #f0c080/#c08070, foliage #5ab87a/#3a8a6a.
Night rule (guide A8): mean luminance 22-40 %, >= 25 % in the first 8 s; near-black <= 30 %; one warm lamp pool ~250 px radius at 2:1; the dark creature always against a paler patch (moon disc, lit sky band or lamp-lit leaves) with a 3-4 px cold rim.

## SET 1: BEDROOM inside the stilt house (shots 2-5, 10, 12-22, 24)
Room box: x -2.2..2.2, floor Y 0 (the floor is raised: the stilts are under it, unseen here), back wall Z 4.6, roof ridge Y 3.4 at X 0, eaves Y 2.1 at the side walls (pitched roof, no flat ceiling: you see the underside of the roof).
- Floor: split-bamboo slats running front-back, 9 cm wide, 1.5 cm dark gaps (bambooS), seeded slight width variation.
- Walls: woven bamboo (sawali) in a diagonal twill: 6 cm strips, alternating bamboo / bambooS lines, drawn as a pattern tile in defs.
- Roof underside: 5 bamboo rafters (8 cm round, ink + one shade stripe) from ridge to eaves at X -1.8, -0.9, 0, 0.9, 1.8, three purlins across; between them the nipa thatch: overlapping leaf rows (each row a scalloped band 12 cm tall, leaf tips pointing down, nipa / nipaS alternating, hash wobble). THE GAP: directly above the bed centre (X 0.1, Y 3.05, Z 3.0) a ragged opening 22 x 14 cm between two rows; params `gap` 0..1 (how far the leaves part: 0 closed, 0.4 = finger-wide eye glint, 1 = 40 x 30 cm, enough for the upside-down face), `dip` 0..1 (leaves around the gap press down 6 cm, used on each tik), `dust` 0..1 (bits of dry leaf falling from the gap, seeded, 12 flakes).
- Bed: a raised bamboo platform (papag) X -1.0..1.2, Y 0..0.45, Z 2.4..3.6; a woven mat (banig) on top with a red-yellow-green stripe pattern (#e04050, #ffc040, #3aa070, thin), two pillows (white, one shade), a patchwork blanket (5 patches: #e05a7a, #ffb040, #3aa0a0, #8a5ac8, #f07a3a, stitch dashes along the seams).
- Mosquito net (kulambo): a box net hung from 4 strings to the rafters over the bed, X -1.05..1.25, top Y 1.7; white #fff4f0 at opacity 0.28 with a fine mesh (pattern 6 px grid at 0.15), seams darker, the front panel bunched up and tied on one side (the "net opening" the drop and the tongue come through, over Lia's belly at X 0.2, Z 3.0). Param `sway` (small breath of air, 1-2 cm at 0.3 Hz).
- Window: back wall right, X 1.0..1.8, Y 0.9..1.6, a wooden shutter propped open with a stick (tukod) at 35 deg; through it the night outside (sky + palm silhouettes + the far tree line); on the sill: Lola's salt line (`saltLine` from legend-mexico, param `salt` 0..1 how far poured) and the salt bowl (a coconut-shell bowl, 16 cm, brown #6a3a2a with a lighter rim, white salt heap); a garlic braid (6 bulbs, cream #fff0d8 with violet streaks) hung on a nail beside it; param `garlic` 0..1 (0 = not hung yet).
- Lamp (gasera): a small tin kerosene lamp with a cloth wick on a shelf at X -1.5, Y 1.1, Z 3.8; flame 5 cm, param `flame` 0..1 and `bend` -1..1 (the flame leans toward the gap when the creature is close); warm pool ~250 px on the wall + floor, flicker 0.94-1.0 seeded; at threat 1 it gutters to 0.55.
- Story props (3+, love): a small Santo Nino statue on a corner shelf with a red cape and a tiny plastic flower; an EMPTY baby cradle (duyan: a woven rattan basket on 4 ropes) hanging from the X -0.9 rafter beside the bed at Y 1.0, swinging gently (param `cradle` swing angle); a stack of tiny folded baby clothes on a trunk at the bed foot; a woven fan (pamaypay) on the blanket; a low stool (for Ben) at X -1.3, Z 2.9.
- Light states: `night-calm` (threat 0, lamp 1), `night-threat` (threat 0.8, lamp 0.7, cold rim on), `silence` (threat 1, lamp 0.55, flame bent toward the gap), `salt-flash` (one frame band of white sparkle where the salt flies, + lamp 1), `morning` not used in this room except shot 24 (`warm`: threat -1, sun through the window as a gold shaft).

## SET 2: CUTAWAY SECTION of the house (FRAME 0, shot 1)
One vertical section through the house, like a dollhouse cut, so the viewer sees the creature on top and Lia directly below in one image:
- Top 38 % of the frame: the night sky (moon 150 px at upper right, behind the creature's head: the pale patch), the roof ridge as a solid band of thatch in section (55 cm thick, leaf rows visible at the cut edge), the Tiktik crouched on it (Fable's pose a), its silhouette 520-560 px tall in frame (>= 27 % of height).
- Middle: the section cut through the roof is a clean ink line with the thatch layers inside; the gap from Set 1 sits right under the creature's head (gap 0.15 at t 0, a few leaves twitching).
- Bottom 55 %: the bedroom from Set 1 seen front-on (net, bed, lamp pool, cradle), Lia lying under the net with her face toward camera-up, eyes opening at 0.4 s; the lamp is the only warm light; the stilts and dark ground under the floor fill the last 7 % at the bottom.
- Camera: frame 0 centred on the line between the creature and Lia; push in 6 % over 2.3 s (ease inOut). Motion onsets: tik head-bob 0.35 s, Lia's eyes 0.4 s, net sway always.

## SET 3: EXTERIOR at night (shots 11, 16b, 22b)
The house on bamboo stilts (1.6 m tall posts, 4 visible), a bamboo ladder to the door, the steep nipa roof against a big moon; banana plants (3, big torn leaves) and two coconut palms; the village: 3 more huts far left at Z 20-30 with tiny lamp windows (param `lights` 0..1: in shot 22b they light up one by one); the far tree line at Z 60 with one taller acacia where the far "TIK TIK" shape sits (a 40 px dark hunched silhouette, rim-lit) in shot 11. Fireflies (8, seeded, slow drift, #ffe880). Ground: packed earth with a dirt path, chickens' coop box under the house. Param `creature` for shot 16b/22b: its flight silhouette crossing the moon disc.

## SET 4: DAY PORCH / open kitchen (batalan) (shots 6-9)
Warm afternoon, DAY table. The bamboo platform at the back of the house, half-open, roof overhang shading the top 20 %; the ladder (5 rungs) on the left where the neighbour climbs up; a bench on the right where Lia sits; a clay stove with a pot, a water jar (banga), a basket of green mangoes, laundry on a line behind (a white shirt, a small blue baby blanket, a floral dress). Chickens (2) pecking below the porch. Light: sun from upper left, warm shadows #b05a6a, dust motes. Shot 9 insert: the dirt path from the porch to the neighbour's gate across the road, banana leaves framing.

## SET 5: MORNING GATE (shot 23)
The neighbour's house across the dirt road: a bamboo fence with a swing gate, bougainvillea (magenta #ff3a9a) over the gate, a potted plant, her house in pink morning light (MORN table). She stands at the gate (Fable's pose). Camera pushes from a wide (her full figure ~45 % height) to her raised bandaged hand (hand >= 150 px, bandage the brightest white in frame).

## SET 6: YOUR BEDROOM (shots 25-26)
A modern bedroom at night, POV from the pillow looking up: a flat white ceiling (cool #3a4a8a in shadow, #6a7ab8 lit) with a round ceiling lamp (off), window blinds throwing 5 soft moonlight stripes across the ceiling (#8ab0ff at 0.35), the top of a wardrobe at the frame edge, a phone glow (#a0c8ff) faintly from below at frame bottom. In the corner above the bed: a small water stain/crack 120 px. Param `drop` 0..1: a glistening drop forms on the crack (0..0.7) and falls toward the camera (0.7..1, grows to 90 px, motion blur 3 frames). Never near-black: mean luminance >= 22 %.

## Props sheet (render each at hero size on one sheet)
salt bowl (coconut shell) + salt line; garlic braid; bolo knife (45 cm, curved wide blade #c8d0e0 with one highlight, wooden handle #6a3a2a, held in Ben's simple hand: grip at the handle centre); clay soup pot with lid and a ladle handle, steam; the gasera lamp lit and guttering; the empty cradle; the Santo Nino shelf; the white bandage (wrapped hand: 3 visible wraps, a small loose end, a faint red spot); the drop (wet highlight, 3 sizes).

## Three details out of love
1. The empty cradle hanging beside the bed, rocking a little in every night shot, still and filled with the baby in shot 24.
2. Lola's salt line on the sill catching the lamp light as tiny sparkles (the same sparkle the thrown salt makes in shot 21).
3. A tiny blue baby blanket drying on the day laundry line, the same blanket swaddling the newborn in shot 24.

## Sheets the builder renders (scene file `tools/svg2d/scenes/tiktik-sheet.mjs`)
To /mnt/project-files/videos/folklore-legend/tiktik/design/: `sets-sheet-v1.jpg` (each set in each light state, 1080x1920 cells shrunk to a grid), `frame0-v1.jpg` (Set 2 with people, full size), `frame0-strip-v1.jpg` (0-2.5 s at 12 fps), `held-v1.jpg` (shot 20 full size), `props-v1.jpg`, `phone-v1.jpg` (all stills at 360x640 with the measured threat height and mean luminance printed BELOW each cell, outside the picture).
