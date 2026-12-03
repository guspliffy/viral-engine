# Lake Bodom: sets, props, light, camera in the Hinterkaifeck way (Opus spec, 3 Dec 2026) -> builders type it in

WHY: Jonny 3 Dec 16:22-16:24 Berlin: crime goes back to the Hinterkaifeck look "with also the love to detail and
image we had there", "Full restyle: people + 3D sets". This file REPLACES the technique of `DESIGN-SETS.md` and KEEPS
its story facts, sets S1-S11, light states, prop states, one-object-one-colour, frame 0, attack-shot rules and
must-read sizes, plus D1, D2, D6 (NOTES.md). People = Fable's `DESIGN-PEOPLE-HK.md`; the split is in section 5.

## 0. The look
Flat hand-inked cel people (cards) stand in SOLID LIT pinhole-3D places: every trunk, canvas panel, bike part and
wall is a polygon volume in metres, hand-ruled ink, cel-toned in 5 flat bands by distance and angle to its lights;
big planes get hard-edged light POOLS (rings, never airbrush); volumes throw hard cast shadows; distance pales in
steps; the camera TRAVELS the whole shot (Rick's Clips) with things sliding past the lens; old-film finish on every
frame. Warm = safety (gold evening, tent lamp, hall lamp), cold = threat (dawn, the grade). Texture near the lens:
weave, stitches, bark, grain, dew. Reference: `hinterkaifeck/design/design-sheet-v3.jpg`, `frame0-v2.png`.

## 1. Kit (code)
- **New lib** `tools/svg2d/lib/crime-bodom-sets3.mjs` (one owner), exporting the names the board and people lib use
  today (`LIGHT, SUN, shadowOnCanvas, tent, tentInterior, shore, forestTrack, fiveFloor, hospital, kiosk, darkLake,
  lab, doorway, court, binoMask, propView, blade, lantern`) so the switch is one import line. The old
  `crime-bodom-sets.mjs` stays frozen; COPY from it (never import) `deformer`, `panelQuads`, the collapse, `bike`,
  `shoe`, `hummock`, `parquet`, `binoMask`, `KILLER_OUT`.
- **Import** read-only: `crime-hk-rooms.mjs` (`light, lum, band, tone, TH, gradeLights, ink3, faceL, boxL, litPlane,
  plaster3, decal, boards3, mesh3, beam3, wainscot, dim, ease, ROOMD`), `crime-hk.mjs` (`nightGrade`), `oldcel3d.mjs`,
  `oldcel.mjs` (`ink, shape, poly, tube, ticks, dots, dashRow, crack, grain, glint, motes, castShadow, mix`). COPY the
  local `bin` (depth sorter): everything after the sky goes into it, drawn far to near.
- **Camera** `camKeys(keys, s, t)`, keys `[{at, C, T, f3}]`: C = lerp, look direction = SLERP of the keys' unit (T-C),
  distance and f3 = lerp (lerping T flips the view on big turns: 25, 34). HK hand sway on every shot: C += (0.012
  sin 1.3t, 0.008 sin(1.7t+1), 0). Easings: `soft` = 0.85 smoothstep + 0.15 u (default; never stops, the last 0.3 s
  still moves), `push` = 0.7 u + 0.3 smoothstep. Key times scale with the real shot length (voice words).
- **Light (HK).** A state = point lights `light(pos, {R, k, amb, hot, dark, glow, gr})` + the SUN as a far light
  `light(-SUN.dir * 2000, {R: 1e5})`, so `lum()` gives a direction cel tone. Faces: `tone()` -> 5 bands; hot band
  mixes to `hot`, dark bands to `dark` (warm plum or cold indigo per state, never `shade()` violet). Big planes
  (canvas, walls, floors, bench, road): `litPlane` with hard rings where a lamp reaches. Grade: `nightGrade(
  gradeLights(K, Ls), amt)`.
- **Cast shadows (hard, flat, A8):** volumes project each vertex along `SUN.dir` to y = 0, clip 25 m, fill
  `mix(ground, dark, 0.45)`; cards use `castShadow` laid along the sun; lamp shadows on canvas = the owner's outline
  projected from the lamp.
- **Haze in steps** toward the state's `haze`: < 12 m 0 %, 12-30 m 15 %, 30-70 m 30 %, > 70 m 45 %, sky line 55 %.
- **Mist = depth planes:** camera-facing hand-cut bands at fixed world z (per set), drawn in the bin, 2 flat
  opacities (0.55 core, 0.30 edge), top edge wobbles 0.15 Hz, drift +x 0.04-0.10 m/s.
- **Water** y -0.25: the sky mirrored, 25 % toward `water`; mirrored geometry (y' = -0.5 - y) at 35 % cut in 6-9 px
  strips offset +-2 px; glitter dashes on the line to the light's reflection; ripple dashes drift +x 0.05 m/s.
- **Foreground passers** (HK; replaces "no foreground layer"): pole, guy rope, reed stems, trunk, handlebar, door
  frame within 0.8 m of the lens, `dof8`, across the frame in <= 0.6 s, never in the caption band y 200-640, never
  over a face or the hero prop. Grass stays on the ground. **DOF** only on passers, and the far shore > 60 m (`dof2`)
  when the subject is < 5 m away; faces, hands, hero props sharp.
- **Finish** `oldcel-finish.mjs` on every clip; measure means after it.
- **Texture (A0 step 6: heroes first, detail last):** weave = cross ticks 4 cm apart < 1.5 m from the lens, 1 px,
  40 %; stitches = `dashRow` 8 mm; wood = `grain`; bark marks wrapped on the visible half of a trunk; dew = 3-4 px dots
  with a dark rim, a glint on 1 in 12 (<= 2 pulses/s); density 0 by 6 m.
- **Unchanged:** phone sizes (A1), NO LETTERING, determinism, flash safety and night measure (`DESIGN-SETS.md` 2).

## 2. Light states (`LIGHT.<name>`; warm vs cold as HK)
SUN.dir = the way the light travels; lights: pos (set metres), R, k. Grade = nightGrade amt.
| state (shots) | sun / key | point lights | hot / dark | sky zenith -> horizon | grade, haze | mean |
|---|---|---|---|---|---|---|
| GOLD (7-9) warm | elev 8 deg from +z -x: dir (0.55, -0.14, -0.82); disc `#fff0c0` + 3 hard halo rings | - | `#ffd890` / `#4a3040` plum | `#8fb0d8` -> `#f4c27a`, rose line `#e8a08a` | 0, `#f0c890` | 45-60 % |
| NIGHT (10, 11) warm in cold | north sky band (+z, low) far light k 0.35, hot `#a8b8e8` | lantern (0, 1.25, 0) R 1.4 k 1.2 hot `#ffcf7a` dark `#2a2438` gr 520 (out at 10's 1.8 s) | as lantern | `#1b2440` -> `#6a7cb0`, rose line `#c88a8a` | 0.55, `#3a4a70` | 22-32 % |
| DAWN (1, 2, 4, 12-19, 24 flash, 32-34) cold | elev 5 deg from +z +x: dir (-0.45, -0.09, -0.89); disc `#f4f2ea` | - (lamp out) | `#f6ecd8` (the one warm note) / `#2a3050` indigo | `#6a80b8` -> `#c8d4e4`, apricot `#f0b890` on the sun side, 4 % | 0.30 (hole at the hot spot), `#b8c8dc` | 28-40 % (>= 25 in 1, 2, 4) |
| MORNING (3, 5, 20-22, 25, 26) flat | elev 40 deg from the SE, thin overcast: dir (-0.35, -0.64, 0.68) k 0.7 | - | `#fff8e8` / `#5a6070` | `#a8c0dc` -> `#dfe8f0` | 0.05, `#d8e0e8` | 50-65 % |
| HOSPITAL (23, 24) cold white | - | window (-1.9, 1.8, -1.1) R 3.2 k 1.1 | `#f4fbff` / `#6a7a88` | panes `#e4ecf0` | 0.08 | 50-62 % |
| DUSK 1969 (27, 28) warm in cold | orange band low behind the kiosk (-z) | bulb (0, 1.95, 0.2) R 1.6 k 1.3 gr 600 | `#ffc468` / `#2a2040` | `#2a3470` -> `#e89050` (lowest 6 %) | 0.50, `#3a4070` | 24-35 % |
| LAB (29) warm pool | - | lamp head (-0.15, 1.45, 0.12) R 0.9 k 1.4; tubes (0, 2.8, 1.2) R 4 k 0.4 hot `#dce8f4` | `#fff0c8` / `#3a3848` | - | 0.12 | 40-55 % |
| STAIR (30) cold + warm behind | frosted window (-1.4, 1.8, 1.3) R 2.6 k 0.8 hot `#eef6ff` | hall pendant (0.25, 2.1, -1.6) R 1.8 k 1.0, IN frame (fixes "30 light off-frame") | `#ffc878` / `#3a3040` | - | 0.15 | 40-55 % |
| COURT (6, 31) day | - | windows (-4.6, 2.4, 0) R 6 k 0.9; door (2.65, 1.2, 6.4) R 3 k 1.2 from 31's 2.4 s | `#fff8ec` / `#5a5a6a` | - | 0.05 | 50-62 % |

**Outdoor ladders (targets you measure on the lit band / the shade band).**
| material | GOLD | NIGHT | DAWN | MORNING |
|---|---|---|---|---|
| grass (ground) | `#a0a848` / `#4e6040` | `#2a3a48` / `#1c2838` | `#3e6058` / `#2a4048`, dew `#e8f4ff` | `#7a9a50` / `#4e6a48` |
| worn earth path | `#b08a5a` / `#6a5040` | `#3a3a50` | `#6a6470` / `#4a4658` | `#9a7e5e` / `#6e5a48` |
| water | `#d9a060`, glitter `#fff2c0`, ripple `#9a6a48` | `#2b3a58`, mirror band `#6a80b8` | `#5a70a0`, sheen `#b8d0e8`, ripple `#3e5080` | `#7890b0`, sheen `#e8eef4` |
| pine crown | `#4e6a3a` / `#2c3e34` | `#16202e` | `#26384a` / `#1b2838` (HK forest) | `#3a5440` / `#2a3e34` |
| pine bark low / high | `#7a6050` / `#d8783e` | `#2a3048` | `#4e4a58` / `#9a6a58` | `#6a5a50` / `#c0683a` |
| birch bark | `#f6ead2` / `#a89cb0` | `#8a94b8` / `#4a5480` | `#dfe4ee` / `#8c98b8` | `#f4f2ec` / `#b0b4c4` |
| canvas outside | `#f4e2b4` / `#b49c84` | lamp-lit `#f8c470` centre -> `#c88440` edge; unlit `#4a5888` | sunlit `#ece8e0` / shade `#8e9ec0` | `#ece2c8` / `#b0a890` |
| reeds dry / green | `#e0b870` / `#8aa040` | `#4a5070` | `#a89a90` / `#4e7060` | `#c8a870` / `#6aa040` |
| mist | `#f8d8a8` 30 % | `#6a7aa8` 40 % | `#d0dcec` low 55 %, mid 35 % | far shore only `#eef2f4` 30 % |
| cast shadow | `#5a4060` 45 % | (none: no sun) | `#2a3050` 40 % | `#6a7090` 30 % |

**Canvas seen from INSIDE (S1)** = each panel's outside light through the weave, then the inside faces toned by it.
DAWN: lake slope `#d8dcea` with the sun's hot spot as 3 hard rings `#f6ecd8` / `#ece6e0` / `#dfe2ec` (r 0.25 / 0.45 /
0.65 m, centre at (-0.6, 0.95, 0.62), behind the killer's shoulder); forest slope `#7a8cc0`; gables `#9aaad8`; the
ground sheet and bags fall into `#2a3050` toward the floor (inside = dark, the canvas = the light, as HK's lamp pool
inverted). NIGHT, lamp on: inner canvas `#f0c27a` hot ring round the lamp r 0.5, `#c89058` r 0.9, `#7a5a58` beyond;
lamp off: lake slope `#3e4c88`, forest slope `#2c3870`, a faint north glow through the flap gap `#6a80b8`.
Seams read as darker translucency bands (two layers of cloth): `mix(panel, dark, 0.22)`, 2.5 cm wide.

## 3. One object, one colour
Unchanged: `DESIGN-SETS.md` section 1 (canvas, poles, bags, ground sheet, lantern, bikes A red / B teal, ignition,
key, shoes, stains never red, blade, binoculars, birch, pine, reeds, cuffs, gavel, kiosk). Those hexes are the BASE
colours fed to `tone()`; the light makes the bands. New bases: pine-board kiosk shelf `#b07a52` (HK plank), enamel
`#f2f0ea` with blue rim `#2a4a9a`, chrome `#d8dee6`, rubber `#26262a`, moss `#6a8a3a`, terrazzo `#b8b4ac`.

## 4. Sets (3D plans in metres; y up; `mkCam`: looking +z puts +x on screen right)

### S1 TENT INTERIOR + S2 SHORE: one plan (shots 1-5, 9-11, 13-22, 24 flash, 26)
Origin = tent floor centre; +x along the ridge to the flap (east), +z to the lake (north).
- **Ground:** `mesh3` height field (0.5 m cells to 12 m, 2 m beyond): y 0 at the tent, y = 0.04 (-z - 3) into the
  forest; the bank drops to y -0.25 over z 3.6..4.0 (earth lip `#6a5040` with roots). Grass = ink ticks on the ground
  (400/m2 near, 0 by 15 m). Water y -0.25, x -60..60, z 4..100; far shore = a solid ridge z 100..108, y 0..4 under 2
  rows of stepped crown cards (12 m), with its reflection.
- **Tent (volume):** ridge x -1.1..1.1 at y 1.45; side walls z +-1.15 up to the eaves y 0.35; slopes to the ridge;
  canvas = 6 panels as `mesh3` grids (slopes 12 x 6, walls 12 x 2, gables 6 x 6) so it can breathe, shake, bulge and
  fall. Uprights at x +-1.1 (dia 3.5 cm), ridge pole (box 3.5 x 3.5 cm), all varnished pine. Flap = +x gable, two
  triangular door panels, 5 cloth ties, opening z -0.45..0.45, 1.3 m; from shot 11 the lake-side panel's lower corner
  is pinned back (triangle 0.45 h x 0.40 w). Sod cloth 0.15 m `#7a3a26` round the foot. Guy ropes (hemp `#d8c8a0`,
  catenary sag 3 cm, `tube3` 8 mm): 2 per gable to pegs at x +-2.2, 3 per side to pegs at z +-1.9; pegs = wood boxes.
- **Inside (D1 order from the lake wall):** heads at x -0.85 on rolled-sweater pillows, feet to the flap: Maila
  z +0.84 (rust bag), Nils +0.28 (olive), Seppo -0.28 (navy), Anja -0.84 (mustard). Bags = `mesh3` lofts 1.9 m, the
  body inside as the bulge (height 0.22 shoulder, 0.17 hip, 0.12 feet), flannel turn-back 0.25 m (plaid), quilting
  lines across every 0.25 m, zip teeth (`dashRow`) on the open side. Ground sheet `#4a5e4e` with 4 creases. Lantern on
  a ridge hook (0, 1.25, 0). At Seppo's feet (0.85, 0, -0.3): thermos, 2 enamel mugs, radio, bun bag (as old spec).
- **Outside:** Nils's shoes at (1.32, 0, 0.20) and (1.32, 0, 0.36), toes +x. Bikes on stands, fronts to the lake,
  A (red) x 2.4, B (teal) x 3.3, z -1.6..0.4, yawed 28 deg as built (CAMLOG `bikeYaw`); nacelle (x, 0.95, 0.35).
  Fire ring (8 stone boxes, dia 0.6) at (-2.6, 0, 2.0) with ash and a dented black coffee pot. Towel on a line from
  the birch (-2.6, -2.4) to a stake (-1.2, -2.2). Shore path, worn earth 0.6 m, along z -2.8 from x -12 to 14.
- **Trees (solid):** BIRCH trunk = 8-sided tapered loft, r 0.13 -> 0.05 over 14 m, slight S-bend, cel toned by the sun
  (bands round the cylinder) + hard ground shadow; crown = 6-9 hanging leaf-cluster cards from
  y 5. Birches at (-2.6, -2.4), (-4.4, -3.6), (1.8, -3.4), (4.6, -4.2), arrival birch (-8.8, -3.2). PINE trunk = 8-sided
  loft r 0.2 -> 0.07, 16-20 m, bark grey-brown to y 6 then orange; dead branch stubs (boxes 0.3 m) y 2-8; crown = 3-5
  flat inked cloud cards y 11-19, each split lit / shade by the sun side. Pines on a seeded grid 2.5-4 m from z -6 to
  -40 (beyond the 2nd row only the trunk + crown card, near-black allowed beyond row 2). Named: east edge (7.6, -1.2)
  and (9.4, -1.9) frame shot 24's figure at (8.4, 0, -1.6); shot 10 framers (-2.4, -7.9), (-4.4, -8.1); shot 17 passer
  (1.1, -8.3).
- **Reeds:** beds x -9..-2.2, z 3.6..6.5 and x 5..10, z 3.6..6.0. Each clump = 5-9 stems (`line3`, 1.6-2.2 m,
  lean +-8 deg, from y -0.25) + last year's plume cards + new green shoots 0.6-0.9 m. < 15 m: clumps 4 per m2; beyond:
  one stepped band card with plume ticks. Reflections in the water.
- **Mist planes:** low (y 0-0.5) at z 2, 6, 15; over water (y 0.3-2.5) at z 10, 25, 45, 70; far band at z 95.
- **Moves:** mist drift; reeds +-4 deg 0.4 Hz; ripples; birch leaves +-2 px 1.5 Hz; pines +-1 deg 0.2 Hz; canvas
  breath +-1.5 cm 0.2 Hz; towel. GOLD: 2 swallows. NIGHT: moths at the lit canvas. DAWN: dew sparkle <= 2/s.
- **Loving detail:** (1) canvas weave + double-stitched seams that glow as darker bands when light comes through,
  with the darned L-patch on the forest slope; (2) dew: beads condensed on the inner canvas under the ridge at dawn
  (one runs down in shot 1), dew on every grass tick near the lens, a drop falling off the canvas corner (19);
  (3) birch bark with peeling paper curls, black lenticels wrapped round the trunk (never in rows); plus the enamel mug
  drying upside down on a peg, its chipped rim, and the guy rope mended with wire.

### S3 FOREST TRACK (7)
- **Plan:** track along z falling 6 deg to the lake: ground y = -0.105 z, z -14..10. Ruts `#9a7a50` 0.25 m wide at x
  +-0.65 pressed 4 cm into a `mesh3`, grass crown between. Solid pines + birches 2.5-8 m each side; split-rail fence at
  x -2.2 (posts every 2.4 m, 2 rails, z -10..6); milk-can stand at (2.4, -4) (platform 1.0 x 0.8, top y 0.9, one can);
  boulder r 0.6 at (-1.8, 2.5). GOLD from behind the camera's left: trunk shadows lie as hard stripes across the ruts,
  shafts between trunks (`beam3` `#fff0c0` 0.22) with motes. Moves: bikes bounce +-3 cm 3 Hz, dust puffs 0.4 m / 0.4 s.
- **Detail:** (1) orange high pine bark glowing, one resin drop catching light; (2) silver-grey rails with lichen
  `#c8b040`, one sagging; (3) the dented milk can with a dull ring of light and a ladle; dust in the shafts.

### S4 REED SPIT across the lake (12, 32-34), in S2 coordinates
- **Plan:** written unrotated; the lib turns spit + cameras 12, 32-34 by `spitRot` 30 deg east round the tent (CAMLOG
  `R30`). Spit from the far shore z 100 to a tip at z 66, x 0.5..4.5 (2.2 m wide at the tip), ground y 0.05, mud edge
  `#4a4038`. Hummock: lofted mound r 1.4, h 0.35 at (2.0, 0, 68.5), sedge, a wet dark side. Boys prone at (1.7 / 2.3,
  0.1, 67.5..69.5), heads -z. Reeds 1.6-2.2 m along both edges, a gap at x 1.4..2.6, z 66.0..66.6 for the
  binoculars; no reed between camera and a boy's head. Mist planes z 62, 50, 30, 12. Moves: plumes nod, a 1 cm wave
  laps the hummock every 1.2 s, two grebes at (6, -0.25, 58) (one dives at 2 s in 32).
- **Detail:** (1) last year's feathery reed heads, frayed, two broken stems; (2) the water edge: lapping line, duckweed,
  three lily pads; (3) the dew-wet binocular strap, a canvas satchel by their knees, the rims taking the sun (glint).

### S5 FOREST FLOOR, 500 m in (25)
- **Plan:** origin = the shoes. Moss `mesh3` (lumps 5-12 cm), blueberry 0.25 m, a fallen pine log (loft r 0.22, 4 m)
  along x at z 1.0, a rotten stump r 0.3 at (1.4, -0.6), pines 1.5-12 m off. The search line (people) walks from x -12
  toward the camera at x -5. The moss mat 0.6 x 0.4 at the origin (mesh3, 6 cm) lifts as ONE piece hinged on its +x
  edge; torn edge 2 cm brown `#7a5636`, white root threads. The shoes on their sides, half under it. MORNING + 3 shafts
  (`#fff6d8` 0.22), one landing on the mat; motes, fern tips nod.
- **Detail:** (1) star-tipped moss with dew, the torn edge with roots; (2) pink blueberry bells `#e8a0b0`, lingonberry
  leaves; (3) a spider web between two twigs in the shaft, bracket fungus on the log.

### S6 HOSPITAL ROOM 1960 (23, 24 open)
- **Plan:** x -1.7..1.7, z -2.1..2.1, y 0..3.0 (HK `walls` shell, plaster with pools). Bed head on the back wall,
  bed x -0.55..0.35, mattress top 0.65, white enamel iron frame (tubes r 2 cm, 4 knobs). Window in the LEFT wall x -1.7,
  z -1.7..-0.6, y 0.9..2.5, 6 panes, deep reveals (`windowIn` copy), a birch branch outside. Cabinet (0.6, -1.8);
  radiator under the window; clock dia 0.36 at (0.9, 2.1) on the back wall, 12 ticks, no numerals; chair (1.1, -0.5)
  with the folded leather jacket. Mint `#cfe0d4` over a dado `#6e9a88` to 1.2 m; linoleum `#a89a80` 0.3 m squares;
  sheet `#f2f0ea`; grey blanket `#7a8090`, 2 stripes `#4a5a78`. The window pool lies on bed and floor as a hard
  parallelogram with the bar shadows.
- **Detail:** (1) lily-of-the-valley in a water glass, stems bent at the waterline; (2) the branch shadow moving in
  the window patch; (3) a glass with a bent glass straw, a kidney dish, paint chipped off the bed knobs.

### S7 KIOSK on the lake road (27)
- **Plan:** box 2.4 x 1.8 x 2.5 m at the origin, board-and-batten, tar-paper roof with a 0.3 m overhang; hatch faces
  +z, 1.0 x 0.7 at y 1.0, plank shutter on a top hinge propped on 2 sticks; inside a bare bulb on a flex, shelves of
  bottle and jar shapes, the man (people) backlit. Gravel road along z 3.5 (2 ruts); the lake beyond at z < -4. The
  bulb = the only warm pool (hatch frame lit, a hard warm wedge on the road); at 2.2 s the shutter falls and the wedge
  goes. Moths, campers in the lower third (never over the hatch), birch leaves.
- **Detail:** (1) falu red paint flaking to grey wood; (2) moths round the bulb, a fly-paper strip turning; (3) a crate
  of 12 blank-capped bottles with glints, a bicycle with a wicker basket, a blank enamel plate on the gable.

### S8 DARK LAKE 1969 (28)
- **Plan:** water y -0.25, the spot at the origin; a reed clump at x -3; far treeline at z 200 (2 card rows); the
  kiosk bulb a tiny warm point at (-30, 2, 180) with one broken streak `#ffb050` 60 px wide (ties to 27); orange only in
  the sky's lowest 6 %. 3 rings grow to r 1.2 m over 2 s and fade, 3 bubbles pop. Nothing floats, nothing sinks on screen.
- **Detail:** (1) the rings as cel rings (lit rim `#6a7cb0`, darker inside); (2) lily pads at x -2.5 rocking on them;
  (3) the streak broken into dashes, the first star.

### S9 LAB 2004 (29)
- **Plan:** bench x -0.9..0.9, z -0.375..0.375, top y 0.92 `#eef2f4`; back wall z 1.4 `#b8c8d8` with shelves (no
  labels), a microscope at (0.6, 0.92, 0.25); grey angle lamp clamped at (-0.7, 0.92, 0.35), head at (-0.15, 1.45, 0.12)
  pointing down: pool r 0.5 as 3 hard rings, the room cool. Shoes on kraft paper `#c49a68` at z 0.05, a rack of 6
  blue-capped tubes, a steel tray with tweezers.
- **Detail:** (1) kraft paper creases and a torn edge; (2) cracked leather, greyed laces, the blank tag on string;
  (3) caps and tray catching the lamp.

### S10 DOORWAY 2004 (30)
- **Plan:** door frame at z 0, x +-0.45, h 2.05, birch-veneer door `#d6b47a`, brass handle, peephole; Nils on the
  threshold. Hall (z < 0): the warm pendant (0.25, 2.1, -1.6) in frame behind his head, a coat on a peg, a shoe rack.
  Stairwell (z > 0): terrazzo, green dado `#a8c8b0` to 1.1 m, white walls, frosted window at x -1.4 (screen right).
- **Detail:** (1) veneer grain, the brass peephole ring; (2) terrazzo chips; (3) a bristle doormat, a hanging sleeve.

### S11 COURTROOM 2004 (31) and its floor (6)
- **Plan:** x -4.5..4.5, z -6..6, y 0..3.4; herringbone birch parquet (copy `parquet`). Dais 0.2 m at z 5.0..5.8,
  judges' table `#e0c48c`, three high-backed blue chairs `#2e4a8a`; carafe, glasses, gooseneck mic, blank blue
  folders, the gavel on its block at (0.15, 1.15, 5.1). Nils's chair (-1.3, 0, 0.6) facing +z. Three tall windows in
  the left wall z -3..5 with white blinds; corridor door in the far wall z 6, x 2.2..3.1, opens in 31 at 2.4 s (hard
  shaft `#fff6dc` on the parquet behind his head). Motes, blinds.
- **Detail:** (1) the parquet's worn path to the stand; (2) the carafe with window reflections, wet rings on the
  table; (3) blind-stripe shadows on the floor, the gavel block's worn ring.

## 5. Props with states (numbers kept from `DESIGN-SETS.md` section 4) and the people / sets split
1. **TENT** `tent(K, t, {state, u, amp, bulge, slit})` moves the 6 canvas grids per vertex: STANDING (breath),
   LAMPLIT (lamp on; the 4 sitting outlines from the people lib projected from the lamp onto the canvas), SHAKE
   (8-12 cm ripples 4-5 Hz per panel, ridge +-6 cm, ropes jerk, a lake peg lifts 3 cm), BULGE (gaussian dome <= 15 cm
   on the panel normal, so `tone()` shows it as 2-3 bands), SLIT (shot 1: cone dent 0.25-0.4 s, then a 2 px dark slit).
   **COLLAPSE as a volume (18, 33):** vertex y = lerp(standing, rest(x, z), ease((t - t0) / 0.45)), t0 = 0.3 + 0.35
   (1.1 - x) / 2.2 s (front first) + 0.1 s lag off the poles; rest = ground + 3 rounded humps over the bag lanes
   (0.15-0.35 m, nothing showing) + 3 cm fold noise; crease lines radiate from the pole ends. The front upright breaks at
   y 0.55 at 0.3 s (raw pine `#f0dcb0`, splinters bent the way it falls), the ridge cracks at x 0.3, the back upright
   ends on the bags with its top at y 0.50 (a low hump stays west); 1.1-1.5 s an air puff lifts a corner 10 cm.
   FLAT (3, 5, 20-22, 34) = rest: ropes slack, one peg out, Nils (people) on top, feet to the flap at x 1.0.
2. **BIKES A/B:** old geometry restyled as volumes: teardrop tank loft, cream knee panels, round nacelle, wheels as 3D
   rings (tyre ink 18 mm, 24 `line3` spokes), chrome with 2 hard highlight bands + sky, sprung saddle, pillion pad,
   stand; no badges. A EMPTY from 9; B KEY_IN 7-14, EMPTY from 14; 5 and 26 both EMPTY (black slit in a bright ring;
   dew on the chrome at DAWN).
3. **SHOES:** loft 0.28 m (toe, vamp, heel, 12 mm sole, eyelets, laces). PAIR (11); MARKS (19: flattened shoe shapes
   with no dew, dew round them, one blade springs back); HIDDEN (25: on their sides, stains `#2a1a12` 60 % with a tide
   line, never red); EVIDENCE (29: cracks, faded stains, grey laces, the blank tag).
4. **BLADE:** shot 1 only, tip <= 0.18 m on the end of the shadow arm, one 30 px glint at 0.9 s. No blood anywhere.
5. **BINOCULARS** 7x50 porro (2 barrel lofts, prism humps, strap); the glint = a rim in the dawn sun. **MASK (33)** as
   old (circles r 520 at (360, 1040) / (720, 1040), eyecup ring, barrel inside `#2c3e54` -> `#3a5068`, one reflection
   arc); inside it the full 3D S2 + S4 at f3 16000.
6. **LANTERN** (red tin storm lantern = a light; flame card, globe takes the hot ring; dark at dawn with one cold
   highlight), **KEY**, **CUFFS** (two 3D rings + 3 links, ratchet shuts in 0.15 s, 2 px recoil), **GAVEL** (cylinder
   head, dark band, round block), **KIOSK SHUTTER** (top hinge, 0 -> 95 deg in 0.4 s, sticks fall), **MOSS MAT**,
   **SWAB**. A prop moves only while a hand moves it (B2).
- **Split. Sets lib owns:** the tent and every canvas state, sleeping bags (volumes; people draw only heads,
  shoulders, Maila's arm and hands as cards, like HK's `sleeperHead`), ground sheet, pillows, bikes (exports saddle,
  pillion and grip points), every prop above, all light, grade, haze, mist, and every shadow of a person (ground and
  canvas). **People lib exports:** card build + mpp + foot point per figure; the killer's OUTLINE in 3 poses
  `killerOutline(pose, t)` (walk, bent arm up, stand far; projected by `shadowOnCanvas`, fallback the old
  `KILLER_OUT`); hands at the contact points the sets lib logs (`logProp`). People never grade and never draw their
  own ground shadow; the set dims each card with `dim(svg, litK(state, p))` and asks for a rim (`o.rim` = side, colour).

## 6. Frame 0 and the attack shots (rules kept; light and camera new)
- **Frame 0 (1):** read sentence and sizes as `DESIGN-SETS.md` 5 (Nils head ~205 px, Maila ~150, shadow >= 600 px,
  arm + blade >= 500, shadow darkest, blade brightest, mean >= 25 %). Camera = the accepted v2 frame (row 1). New: the
  sun's 3 hot rings behind the shadow's shoulder, weave and seams glowing on the lake slope, dew beads under the ridge
  (one runs), the dark lantern glass with one cold highlight, the floor falling to `#2a3050`.
- **2, 4, 17, 18:** as `DESIGN-SETS.md` 6; birds = 9 dark cards 60-110 px, wings 6 Hz, shadows on the water. The
  killer is not drawn in 17 and 18 and his face is never shown. Violence never: shadow on lit canvas, shaking volume,
  birds, cut.

## 7. Cameras per story shot (keys at shot seconds: C -> T, f3; "must read" sizes = `DESIGN-SETS.md` section 7, they
win over the numbers; log every change in CAMLOG). Every shot travels; ease `soft` unless named. Hero = D5 still.
| # | s | keys | ease, passers, life | lands on (D5) |
|---|---|---|---|---|
| 1 | 2.6 | 0: (0.75, 0.85, -0.70) -> (-0.70, 0.50, 0.70) 1500; 2.6: (0.55, 0.81, -0.50) -> (-0.72, 0.55, 0.78) 1500 | push; slit 0.25-0.4, tip 0.4-0.9, glint 0.9 | HERO 1 at 0.9 s, frame 0 at 0 |
| 2 | 1.4 | 0: (1.6, 0.30, 3.85) -> (-0.3, 0.80, 1.0) 1100; 1.4: (0.7, 0.45, 3.55) -> (-0.5, 0.85, 1.0) 1250 | reed stems at x 1.2-1.4 pass low left; shake 0.2-1.2, birds 0.5 | HERO 2 at 0.6 s |
| 3 | 2.4 | 0: (3.4, 4.4, 3.0) -> (0.2, 0.15, 0.1) 1000; 2.4: (0.9, 1.3, 0.8) -> (0.15, 0.15, -0.25) 1400 | crane down; gulls | HERO 3 at 2.0 s (fingers twitch) |
| 4 | 3.2 | 0: (0.85, 0.75, -0.8) -> (-0.4, 0.85, 1.0) 900; 3.2: (0.3, 0.72, -0.6) -> (-0.6, 0.9, 1.0) 950 | Anja's bag foot near the lens; jolts on strikes 0.3 / 1.2 s | - |
| 5 | 2.4 | 0: (3.2, 1.38, -0.5) -> (3.34, 1.0, 0.2) 1500; 1.0: (3.3, 1.4, -0.3) -> (3.3, 1.0, 0.25) 1350; 2.4: (2.1, 1.0, 1.1) -> (1.0, 0.12, 0.2) 1100 | handlebar passes; feet end at (560, 1250), 420 px | feet = match into 6 |
| 6 | 2.8 | 0: (-1.3, 0.30, 0.05) -> (-1.3, 0.15, 0.85) 1100; 1.3: same + 2 cm push; 2.8: (-0.55, 1.45, 2.2) -> (0.15, 1.15, 5.1) 2200 | crane over his shoulder; gavel down 2.2 s | HERO 6 at 0 (ankles), gavel 2.2 |
| 7 | 2.8 | 0: (0.9, 0.6, 6.0) -> (0, 0.9, -2.0) 1100; 2.8: (1.0, 0.65, 8.6) -> (0, 0.9, 3.5) 1100 | retreats ahead of the bikes; fence posts pass left | - |
| 8 | 5.4 | 0: (-9.2, 1.35, -3.6) -> (-7.0, 1.25, -1.2) 1000; 2.6: (-8.4, 1.5, -2.6) -> (-6.0, 1.2, 1.0) 1050; 5.4: (-7.6, 2.4, -1.4) -> (-3.0, 0.6, 12) 1000 | arrival birch passes; D6: all four already off the bikes | HERO 8 at 4.5 s (gold lake opens) |
| 9 | 3.0 | 0: (3.3, 1.1, 2.2) -> (2.5, 1.0, -0.6) 1250; 3.0: (2.6, 1.3, 2.0) -> (2.0, 1.6, -4.0) 1100 | tilt up to the dark edge; branch dips 1.4 s | - |
| 10 | 3.0 | 0: (-3.6, 1.5, -8.6) -> (0, 0.75, 0) 1500; 3.0: (-2.8, 1.4, -7.2) -> (0, 0.7, 0) 1500 | creeps between the framer pines; lamp out 1.8 s | - |
| 11 | 2.5 | 0: (-0.35, 0.42, 0.2) -> (1.3, 0.05, 0.25) 1500; 0.6: same; 1.8: (0.3, 0.7, 0.62) -> (-0.85, 0.2, 0.5) 1000; 2.5: (0.22, 0.7, 0.66) -> (-0.85, 0.22, 0.5) 1050 | through the pinned flap to the shoes, pan to the faces; ember fades | HERO 11 at 2.0 s |
| 12 | 2.0 | 0: (-0.6, 1.4, 100) -> (0, 1.1, 0) 6800; 2.0: (0.0, 1.45, 100) -> (0, 1.1, 0) 7000 | tele drift (R30); glint 0.6 / 1.5 s; log its screen spot for 32 | HERO 12 at 1.5 s |
| 13 | 2.5 | 0: (-1.3, 0.22, -4.6) -> (-1.6, 0.18, -6.2) 1400; 2.5: (-1.15, 0.30, -3.9) -> (-1.55, 0.22, -5.6) 1400 | retreats low before the boots | - |
| 14 | 2.4 | 0: (3.25, 1.45, -0.6) -> (3.34, 1.0, 0.2) 1400; 2.4: (3.2, 1.36, -0.48) -> (3.34, 1.0, 0.2) 1500 | push; key out 1.2 s | - |
| 15 | 1.6 | 0: (0.05, 0.48, -0.60) -> (-0.85, 0.40, 0.55) 1300; 1.6: (0.15, 0.50, -0.50) -> (-0.85, 0.40, 0.55) 1300 | trucks against the shadow's slide | - |
| 16 | 2.2 | 0: (0.1, 0.50, -0.70) -> (-0.6, 1.0, 0.9) 1000; 1.3: (-0.25, 0.42, -0.55) -> (-0.85, 0.18, -0.84) 1000; 2.2: 2 cm push | tilt DOWN from the bent shadow to Anja (D1 puts her at the forest wall); eyes open 1.5 s | - |
| 17 | 2.2 | 0: (2.2, 1.2, -8.8) -> (0, 0.75, 0.3) 1600; 2.2: (1.6, 1.3, -7.8) -> (0, 0.75, 0.3) 1600 | passer pine (1.1, -8.3) slides left; handheld x2 | - |
| 18 | 2.2 | 0: (3.9, 0.75, -3.2) -> (0, 0.5, 0) 1300; 2.2: (3.3, 0.9, -2.6) -> (0, 0.45, 0) 1300 | crab left as the mist rolls | HERO 18 at 1.1 s (flat), mist 2.0 |
| 19 | 3.0 | 0: (2.15, 0.55, 0.90) -> (1.32, 0, 0.27) 1100; 3.0: (1.85, 0.36, 0.68) -> (1.32, 0, 0.27) 1250 | push down; drop falls off the canvas corner | - |
| 20 | 2.6 | 0: (-1.6, 1.55, -2.6) -> (-6, 1.4, -2.9) 1400; 2.6: (-0.4, 1.5, -2.5) -> (-4, 1.4, -2.9) 1500 | leads him; he stops dead at x -2.2 at 1.6 s | - |
| 21 | 3.2 | 0: (-2.6, 1.85, -3.1) -> (0.2, 0.2, 0.2) 1200; 3.2: (-1.95, 1.55, -2.45) -> (0.3, 0.2, 0.15) 1250 | his shoulder passes left | HERO 21 at 2.4 s (chest) |
| 22 | 4.2 | 0: (6.2, 2.3, -7.2) -> (0.5, 0.5, -0.5) 1000; 2.0: (5.4, 2.4, -6.2) -> (2.2, 0.3, -2.6) 1000; 4.2: (3.8, 1.1, -4.5) -> (3.0, 0, -3.6) 1100 | crowd legs pass; crane down to the prints | - |
| 23 | 2.6 | 0: (0.75, 1.30, 0.35) -> (-0.1, 0.95, -1.3) 1400; 2.6: (0.45, 1.22, -0.05) -> (-0.2, 0.98, -1.4) 1500 | bed knob passes; clock ticks | - |
| 24 | 2.8 | 0: (-0.05, 1.0, -1.0) -> (-0.05, 0.95, -1.65) 1300; 0.9: (-0.05, 0.99, -1.15) same; CUT; 0.9: (5.6, 1.25, -0.45) -> (8.4, 1.2, -1.6) 1200; 2.8: (6.1, 1.24, -0.7) same | ONE cut; red points in over 4 frames at 1.1 s | HERO 24 at 1.4 s |
| 25 | 4.6 | 0: (1.6, 1.6, 0.4) -> (-10, 1.2, 0.5) 1000; 2.0: (0.9, 0.7, -0.4) -> (0, 0.08, 0) 1200; 4.6: (0.66, 0.3, -0.3) -> (0.05, 0.09, -0.07) 1450 | search line walks at x -5..-12 toward the camera; the arm enters from frame top (D6); slerp turn | HERO 25 at 3.6 s (shoes) |
| 26 | 2.8 | 0: (3.4, 1.38, -0.5) -> (3.34, 1.0, 0.2) 1500; 2.8: (3.05, 1.38, -0.45) -> (3.34, 1.0, 0.2) 1500 | orbit; crowd legs pass; A's nacelle (screen left) also empty | - |
| 27 | 2.8 | 0: (-2.8, 1.45, 7.4) -> (0, 1.5, 0.9) 1300; 2.8: (-1.8, 1.5, 5.9) -> (0, 1.5, 0.9) 1300 | push along the road; shutter 2.2 s | - |
| 28 | 2.8 | 0: (0, 0.75, -4.4) -> (0, -0.25, 0) 1100; 2.8: (0, 0.40, -3.6) -> (0, -0.25, 0) 1100 | sinks toward the water; reed clump passes left | HERO 28 at 2.2 s (rings close) |
| 29 | 6.6 | 0: (-0.9, 1.45, -1.1) -> (0, 0.95, 0.1) 1000; 2.5: (0, 1.55, -0.45) -> (0, 0.93, 0.05) 1050; 6.6: (0.18, 1.15, -0.38) -> (0.05, 0.93, 0.08) 1300 | lamp head passes top left; swab touches at 2.6 s | - |
| 30 | 2.4 | 0: (0.12, 1.28, 1.25) -> (0, 1.45, 0) 1300; 2.4: (0.08, 1.32, 0.98) -> (0, 1.45, 0) 1350 | door frame edge passes; cuffs click 0.8 s; hall lamp in frame | HERO 30 at 0.8 s |
| 31 | 6.0 | 0: (-2.6, 1.4, -1.2) -> (0.6, 1.55, 4.6) 1050; 2.6: (-1.9, 1.3, -0.4) -> (0.9, 1.5, 4.6) 1250; 6.0: (-1.75, 1.22, -0.1) -> (0.6, 1.3, 4.6) 1350 | D6: judges already standing; head bows; door opens 2.4 s, light behind his head | - |
| 32 | 4.0 | 0: (2.6, 0.75, 70.6) -> (2.0, 0.3, 68.5) 1100; 1.8: (3.6, 1.6, 71.8) -> (1.6, 0.3, 67.8) 1100; 4.0: (3.9, 1.7, 72.2) -> (1.4, 0.3, 67.6) 1100 | (R30) starts on the glint at 12's spot; reed plumes pass | - |
| 33 | 4.5 | 0: (2.0, 0.45, 69) -> (-0.2, 0.7, 0) 16000; 3.0: same; 4.5: same C -> (-0.6, 1.0, -3.0) 16000 | in the mask; shake 7 Hz +-10 px + drift +-20; pan follows the man into the trees | HERO 33 at 2.6 s (man up) |
| 34 | 3.5 | 0: (2.3, 0.35, 66.9) -> (2.0, 0.40, 68.5) 1100; 1.4: (3.4, 0.7, 67.4) -> (1.8, 0.4, 68.4) 1100; 3.2: (2.4, 1.4, 70.2) -> (0, 1.0, 0) 2400; 3.5: drift | (R30) faces, side, then over their heads to the flat tent; cut to black on the trees | - |

## 8. Build order (3-4 items per builder; each ends with its sheet + a measured still; heroes first, detail last)
- **B1 kit:** (1) `crime-bodom-sets3.mjs` skeleton, imports, `bin`, `camKeys` + easings; (2) `LIGHT` 9 states, sun
  lights, grade, haze steps, mist planes; (3) light-state sheet: a box, a cylinder, a canvas panel, a plane per state.
- **B2 shore ground:** (1) ground mesh, bank, water + reflections + glitter; (2) pine and birch volumes with cast
  shadows; (3) reeds + far shore. Sheet: S2 empty in GOLD / NIGHT / DAWN / MORNING.
- **B3 tent:** (1) canvas grids + poles + ropes + STANDING / LAMPLIT / SHAKE / BULGE / SLIT; (2) COLLAPSE + FLAT; (3)
  interior: bags, sheet, pillows, lantern, mugs, radio; (4) `shadowOnCanvas` + blade. Sheet: frame 0 + 2 + 18 stills.
- **B4 props:** (1) bikes + key states; (2) shoes 4 states + moss mat; (3) binoculars + mask, cuffs, gavel, shutter.
- **B5 hero pass 1:** cameras + detail for 1, 2, 3, 11, 12, 18, 21 (S1/S2 hero stills, judged alone first).
- **B6 far sets:** S3 track, S4 spit + hummock, S5 forest floor; cameras 7, 8, 25, 32-34 (8, 25, 33 are heroes).
- **B7 rooms:** S6 hospital, S7 kiosk, S8 dark lake; cameras 23, 24, 27, 28.
- **B8 2004:** S9 lab, S10 doorway, S11 court; cameras 6, 29, 30, 31 (6 and 30 are heroes).
- **B9 the rest:** camera rows 4, 5, 9, 10, 13-17, 19, 20, 22, 26 in the sheet scene; the self-check sheets; the
  measuring pass. Each builder reads only sections 0-2 + 3 + its own set / prop / camera rows (by line range).
- **Self-check sheets (A12):** light-state sheet; each set per light state with people at true scale (placeholders
  until Fable's cards land); props sheet (tent 7 states incl. collapse at u 0.2 / 0.5 / 1, bikes KEY_IN / EMPTY,
  shoes 4, blade, binoculars, mask, cuffs, gavel, shutter); D5 hero stills sheet (14, full size, judged first);
  every shot at 2 times + its first and last frame (camera travel visible); phone sheet 360 x 640; measuring pass
  (sizes vs must-read, eye lines, mean + near-black per DAWN / NIGHT / DUSK still, after the finish); 12 fps strips of
  1, 2, 4, 17, 18, 24, 33 with the flash numbers; a 1-s camera strip of 8, 25, 34 (slerp turns, no flip).
