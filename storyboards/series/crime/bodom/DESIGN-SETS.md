# Lake Bodom: sets, props and light (Opus design spec, 3 Dec 2026) -> builder builds, Fable checks once

Builder: type it as written. Move a camera only to hit its row's "must read" sizes, and log the new numbers in
SELF-CHECK. Story: `STORY.md` v1b (LOCKED). People, hands, clothes, helmets and the killer's outline are Fable's
(`DESIGN-PEOPLE.md`); this file places, frames and lights them.

**Look.** SomeOnesCrime old hand-inked cel, as Banco Rio (thin warm ink, flat fill + ONE shade tone per form,
light as soft radial pools of 4+ stops, `oldcel-finish.mjs` on every frame). Real places, true scale, Finland 1960.
**Crime colour:** bold and saturated, warm and safe (gold evening, lamp) -> cold threat (cobalt and cyan dawn). Never
grey-blue mush: every cold state has a saturated sky, a saturated lake and a blue-green ground.
**House rules.** NO LETTERING ANYWHERE: no tank badges, plates, signs, labels, tags, clock numerals or court crests.
NO FOREGROUND GRASS LAYER: grass only on the ground plane, no blades in front of a subject or on the lower edge.
WHOLE FRAME SHARP: no dof, no blur; distance = haze only (mix to the mist colour, 0 % at 5 m, 45 % at 120 m).
Deterministic (`h2()`, `t`). Max hold 2.5 s; something moves in every frame (each set's "Moves").
**Code.** NEW `tools/svg2d/lib/crime-bodom-sets.mjs` (one owner; people go in `crime-bodom-people.mjs`, which imports
`LIGHT`, `SUN`, `shadowOnCanvas` from here). Base: `oldcel.mjs` (ink, shape, poly, grain, crack, motes, glint),
`oldcel3d.mjs` (`mkCam(C, T, f3)`, metres, y up). COPY (never import, never edit) from
`crime-heist-rio-sets.mjs`: `bin`, `putFigs`, `slab`, `pool`, `pool3`, `softPlane`, `beam3`, `segs3`, `motes`,
`floorShadow`, `shadowRect`, `grade`, `gradeFrame`, `cyl`, `skyFill`, `tubePoly`, `tube3`. Ink `#1c1a28`.
**Camera convention (mkCam):** looking +z puts +x on screen RIGHT, looking -z puts +x on screen LEFT. Tables give
C -> T, f3, and h / d / pitch (camera height m, distance C to T m, pitch deg).
**Phone (A1):** caption band y 200-640 calm (no face, hero prop or pulse); eyes y >= 780; hero prop >= 220 px, acting
hand 150, meaning part 70, lines 6-9 px; dead area <= 20 % (ground/water 30 % with ripples or dew); 60 px margins.

## 1. One object, one colour (every shot)
| Object (shots) | fill / shade, accents (read) |
|---|---|
| Tent canvas (1-5, 9-11, 15-22, 33, 34) | unbleached duck `#e8dcb8` / `#b4a888`; seams every 0.55 m 3 px `#a89a78`; sod-cloth band 0.15 m `#7a3a26`; darned L-patch on the forest slope `#d8c8a0` (the cream tent, brightest thing on the shore) |
| Tent poles (18) | varnished pine `#c89a5a` / `#8a6232`; break = pale raw pine `#f0dcb0` |
| Sleeping bags (1, 4, 11, 15, 16) | Maila rust `#c4562a`, Nils olive `#4e7a3a`, Anja mustard `#d0a032`, Seppo navy `#2e4e8e`; turned-back flannel: boys red-black buffalo check, girls cream-blue check (four bags, four colours) |
| Ground sheet | rubberised green-grey `#4a5e4e` / `#34443a` |
| Storm lantern (10, 11, 4) | red tin `#b8302a` / `#7a1e1a`, glass globe, brass burner `#d6a84a`, flame `#ffd27a` |
| Bike A, Seppo's (7-9, 5, 26) | cherry red tank `#b8282a` / `#7a1a1e`, cream knee panel `#efe2c4`, gold pinstripe `#d6a84a` (red bike) |
| Bike B, Nils's (7, 8, 14, 5, 26) | teal-green tank `#2e7a72` / `#1e524c`, cream knee panel `#efe2c4` (teal bike) |
| Both bikes | frame `#1e1e24`, chrome `#d8dee6` / `#8a929e`, tyres `#26262a`, saddle brown leather `#5a3422` |
| Ignition (5, 14, 26) | chrome ring dia 5 cm on top of the headlamp nacelle, keyway slot 22 x 5 mm `#0e0e14` (the empty slot = a black slit in a bright ring) |
| Bike key (9, 14) | steel `#c8ccd4` / `#7a808c`, round bow, brown leather tab `#7a4a2a` on a split ring |
| Nils's shoes (11, 19, 25, 29) | brown leather `#6a3a22` / `#4a2616`, pale laces `#e0d4b8`, soles `#2a201a` (the same pair every time) |
| Shoe stains (25, 29) | soft patches `#2a1a12` 60 % with a tide-line edge (guide A9), never red ("dark stains") |
| Blade tip (1 only) | steel `#e4ecf6`, spine line `#5a6478` 6 px, ink 4 px (thin bright sliver) |
| Binoculars (32-34) | black leatherette `#1e1e22`, chrome objective rims `#d8dee6`, brown strap `#6a4428` |
| Birch trunks | `#eef0f2` / `#b8c0cc`, black lenticel dashes `#1e2030` 5-7 px (scattered, never in rows, guide A9) |
| Scots pines | bark lower grey-brown `#6a5a50`, upper orange `#c0683a`, crowns per light state |
| Reeds | dry plumes `#c8a870`, stems `#a89060`, new shoots `#6aa040` |
| Handcuffs (30) | steel `#c8ccd4` / `#7a808c`, highlight `#ffffff` 3 px |
| Gavel (6, 31) | birch `#d8a868` / `#9a6a3a`, dark band `#4a2a1a`, round block |
| Kiosk (27) | falu red boards `#9a3a2a` / `#6a2418`, white trim `#f0ece0`, tar-paper roof `#3a3a40` |

## 2. Light states (code: `LIGHT.<name>`, same fields as Rio's LIGHT)
| name | shots | hot / dark / amb / grade / amt / glow | key you can point at | mean target |
|---|---|---|---|---|
| GOLD | 7, 8, 9 | `#ffe0a0` / `#4a3a5e` / 0.30 / `#e8b070` / 0.12 / `#ffcf70` | the low sun over the lake (from +z, -x), elevation 8 deg, `#ffc860` | 45-60 % |
| NIGHT_BLUE | 10, 11 | `#b8d4ff` / `#1a2858` / 0.12 / `#3a4e9a` / 0.48 / `#f4b050` | the bright north sky band over the lake + the storm lantern inside the tent (shot 10 to 1.8 s) | 22-32 % |
| DAWN | 1, 2, 4, 12-19, 24 flash, 32-34 | `#eaf2ff` / `#22346a` / 0.22 / `#4a6aaa` / 0.36 / `#cfe6ff` | the low hazed sun over the lake's far right (from +z, +x), elevation 5 deg, a pale disc `#f4f6ff` | 28-40 % (25 % or more in 1, 2, 4) |
| MORNING | 3, 5, 20-22, 25, 26 | `#fffaf0` / `#5a6a8a` / 0.42 / `#e0e8ee` / 0.05 / `#fff6e0` | the bright high-overcast sky, sun a soft disc high in the south | 50-65 % |
| HOSPITAL | 23, 24 open | `#f4fbff` / `#5a7a8a` / 0.40 / `#d8ece4` / 0.06 / `#ffffff` | the tall window, screen left | 50-62 % |
| DUSK | 27, 28 | `#ffc468` / `#1c2458` / 0.12 / `#3a4a90` / 0.45 / `#ffb050` | the kiosk bulb (27); the sky's orange band (28) | 24-35 % |
| LAB | 29 | `#fff4dc` / `#3a4a6a` / 0.30 / `#c8d8e8` / 0.12 / `#ffe8b8` | the angle lamp over the bench; cool tubes in the room | 40-55 % |
| STAIR | 30 | `#eef6ff` / `#3a4868` / 0.30 / `#b0c4dc` / 0.15 / `#ffc878` | the frosted stairwell window (cold, screen right) + the warm hall lamp behind Nils | 40-55 % |
| COURT | 6, 31 | `#fffaf0` / `#5a6280` / 0.40 / `#e4e0d4` / 0.05 / `#fff6dc` | the tall windows (screen left) + the open door's daylight (31) | 50-62 % |

**Palette ladders (outdoor states).**
- GOLD: sky horizon `#f2a85a` -> zenith `#7ab0e0`; lake `#e8a85a`, glitter `#fff0b8`, ripples `#b8784a`; grass lit
  `#8ab040` / shade `#3e6a3e`; pine crowns `#2e5a3a`, under the canopy `#1e3a32`; lit pine bark `#d8783e`; birch
  `#fbeed8`; canvas `#f4e2b4`; long violet shadows `#5a4a7a` at 45 %.
- NIGHT_BLUE: sky zenith `#24307a` -> horizon band `#8fb4ec`, with a thin rose line `#e89a8a` on the horizon over the
  lake lake `#344e9a`, mirror band `#8fb0e8`; grass `#24486a`; pines `#14284e`, trunks
  `#2a3a64`; birch `#9aaee0`; lamp-lit canvas `#f8c470` centre -> `#d08a40` edges; unlit canvas `#4c66b4`; mist
  `#7a9ad8` at 40 %.
- DAWN: sky zenith `#3e6ac0` -> horizon `#a8d4f0`; apricot band `#f2b48c` only on the sun's side, 4 % of the sky
  height (the one warm note); lake `#3e6aa8`, cyan sheen band `#8ad4ec`, ripples `#2a4e8a`; grass blue-green `#2e6a5a`
  with dew dots `#e0f4ff` 3-4 px; pines `#1a4048` / `#10303a`; birch `#e6eef8`; canvas sunlit outside `#eef0f4`, shade
  side `#8aa4cc`; mist `#d4e8f8` (low band 55 %, mid band 35 %).
- MORNING: sky `#e8f2fa` -> `#a8cce8` at the top; lake `#5a8ab8` with white sheen bands `#e8f4ff`; grass `#5aa040` /
  `#3a7a3a`; pine crowns `#2a5a3a`; birch `#f8f8f4`; shadows soft `#6a7aa8` at 30 %; one last mist band on the far
  shore only.

**Canvas from inside (S1)** = the light on each panel's outside face. DAWN: sunward lake slope `#dfe8f6` with a hot spot `#f6f0e0` (r 0.6 m) where it faces the sun, the forest slope `#7c9cd0`,
the gables `#9db8e0`, seams as darker translucency bands `#b8c8e0`. NIGHT_BLUE: lake slope `#5a74c0`, forest slope
`#3e56a0`. The killer's shadow: core `#353b76`, edge 3 px where his body touches the canvas and 14 px where it is 30 cm
or more away. Never black and never a flat grey: it is cold indigo.
**`shadowOnCanvas(fig, pose, t)`:** project Fable's killer outline onto the canvas plane along `SUN.dir`
(-0.45, -0.09, -0.89), so the shadow has its owner's outline (guide A8). Never draw a shadow by hand.
**Night measure (guide A8):** measure every NIGHT_BLUE, DAWN and DUSK still: mean in the target column, pixels darker
than 16 % at 30 % or less. Near-black (`#0e1420`) is allowed only in the pine forest beyond the second trunk row, the
keyway slot and the binocular barrels.
**FLASH SAFETY (shots 1, 2, 4, 10, 17, 18, 24, 33):** frame-to-frame mean-luminance change 8 % or less, except at a
hard cut. No full-frame flash. Any light pulse (glint, lamp, red points) 2 per second at most (under 3 Hz). No colour
strobing. Camera jolts: 3 per second at most. A tent shake is motion, never a light change: the canvas shading may
shift with a bulge, but the frame mean stays within 8 %.

## 3. Sets (one plan per place; every camera in section 7 sits on them)

### S1 TENT INTERIOR (1, 4, 11, 15, 16) and S2 SHORE (2, 3, 5, 9, 10, 13, 14, 17-22, 24 flash, 26): ONE plan
**Plan (m).** Origin = tent floor centre; +x along the ridge to the flap (east), +z to the lake (north), y up. Ground
y 0; waterline z 4.0 (bank drops to water y -0.25 over z 3.6-4.0).
- **Tent:** ridge x -1.1..1.1 at y 1.45; vertical side walls at z +-1.15, y 0-0.35, roof slopes up to the ridge;
  uprights at x +-1.1 (dia 3.5 cm) + ridge pole.
  The flap is on the +x gable: two triangular door panels, 5 cloth ties, opening z -0.45..0.45, 1.3 m high. From shot
  11 on, the lower corner of the lake-side panel is pinned back, leaving a triangle 0.45 m high and 0.40 m wide.
  Guy ropes: 2 per gable (pole top to a peg at x +-2.2) and 3 per side (eave to a peg at z +-1.9).
- **Inside:** four lanes, heads at x -0.85 on rolled-clothes pillows, feet toward the flap: Maila z +0.84 (lake wall),
  Nils +0.28, Anja -0.28, Seppo -0.84 (forest wall). The lantern hangs from a ridge hook at (0, 1.25, 0). At Seppo's
  feet: a red tartan thermos `#a83a30`, two white enamel mugs with blue rims `#2a4a9a`, a portable radio (cream
  `#e8dcc0` / maroon `#7a2a30`, round grille of scattered dots, blank dial window), and a paper bag of buns `#c8a070`
  with a rolled top.
- **Outside:** Nils's shoes on the grass at the pinned corner, (1.32, 0, 0.20) and (1.32, 0, 0.36), toes +x. Bikes
  on stands along z, fronts to the lake, z -1.6..0.4: A (red) x 2.4, B (teal) x 3.3; nacelle at (x, 0.95, 0.35),
  ignition ring on its top; helmets (Fable) on the bars. Fire ring, 8 stones dia 0.6, at (-2.6, 0, 2.0): ash, a dented
  black coffee pot `#2e2a2a`. A towel (white, blue stripe) on a line from the birch (-2.6, -2.4) to a stake (-1.2, -2.2).
- **Land and trees:** the shore path (worn earth `#8a6a4a`, 0.6 m wide) runs along z -2.8 from x -12 to x 14. Four
  birches stand at (-2.6, -2.4), (-4.4, -3.6), (1.8, -3.4) and (4.6, -4.2); their crowns are leaf clusters. Scots
  pines start at z -6 (trunks 0.3-0.45 m, 2.5-4 m apart, 16-20 m tall) and the forest goes back to z -40. The east
  pine edge reaches the shore at x 8..14 (for the 24 flash). The forest track joins from the west at (-12, 0, -3).
- **Water:** reed beds at x -9..-2.2, z 3.6..6.5, and x 5..10, z 3.6..6.0; open water in front of the tent. A lake
  ~110 m across; the far shore is a low dark treeline (12 m) at z 100. A reed spit runs out from it to a tip at z 66,
  x 0.5..4.5 (S4).
- **Moves:** 3 mist bands drift +x (low y 0-0.5 at 0.06 m/s, mid over water y 0.3-2.5 at 0.10, far 0.04), thickness
  wobble 0.15 Hz; reeds +-4 deg at 0.4 Hz (seeded); ripple dashes 3-5 px slide +x 0.05 m/s; reflections 35 % with
  2 px break-up; birch leaves +-2 px at 1.5 Hz; pines +-1 deg at 0.2 Hz; canvas breath +-1.5 cm at 0.2 Hz; towel.
  GOLD: 2 swallows. NIGHT_BLUE: moths at the lit canvas. DAWN: dew sparkle, 1-2 per second.
- **Out of love:** the darned L-patch; a mug drying upside down on a peg; a guy rope (hemp `#d8c8a0`) mended with wire.

### S3 FOREST TRACK (7)
**Plan.** Track along z, falling 6 deg to the lake (+z, the S2 clearing 30 m ahead): dirt ruts `#9a7a50` 0.25 m wide,
1.3 m apart, grass crown `#6a9a3a`; pines and birches 2.5-8 m each side. Props: split-rail fence (left), milk-can
stand (plank platform, one aluminium can `#c8ccd0`), boulder `#8a8a80` with yellow lichen `#c8b040`.
**Light:** GOLD from ahead; long trunk shadows across the track, gold motes. **Moves:** bikes bounce +-3 cm at 3 Hz,
dust puffs rise 40 px and fade in 0.4 s, leaves.

### S4 ACROSS THE LAKE: REED SPIT (12, 32, 33, 34), in S2's coordinates
The far shore at z 100; the spit runs from z 100 to a tip at z 66, x 0.5..4.5. Reeds (1.6-2.2 m) stand all along it.
At the tip is a mossy hummock `#5a7a4a` where the boys lie prone side by side at (2.0, 0.1, 67.5..69.5), heads -z
toward the tent. The binoculars poke through a gap in the reeds. No reed stands between the camera and a boy's head.
**Moves:** reed plumes nod; mist; the water laps at the hummock edge (a 1 cm wave line every 1.2 s).

### S5 FOREST FLOOR, 500 m in (25)
Origin = the shoes. A moss carpet `#6aa83a` / `#3e7a2e`, blueberry shrubs 0.25 m `#3a7a3a` with pink flower dots
`#e8a0b0`, a fallen pine log with bracket fungus `#c89a5a`, and a rotten stump. Pine trunks stand 1.5-12 m off. The
search line (6 men, Fable) walks at z -5..-12 with sticks. The moss mat (0.6 x 0.4) lifts as one piece; its torn edge
shows a 2 cm brown underlayer `#7a5636` and white root threads (5 px). The shoes lie on their sides, half under it.
**Light:** MORNING, with 3 sun shafts through the crowns (beam3, `#fff6d8` at 0.22) and motes.
**Moves:** the men walk, the shafts' motes drift, and fern tips nod.

### S6 HOSPITAL ROOM 1960 (23, 24 open)
Room 3.4 x 4.2 x 3.0 m, origin at its centre; bed head on the back wall z -2.1; tall barred window in the left wall
(x -1.7, z -0.5..0.7), a birch branch outside. Mint walls `#cfe8da`,
green dado `#5e9e86` to 1.2 m; white enamel iron bed, sheet shaded `#b8c8d4`, grey blanket with 2 stripes `#5a6a80`.
Props: bedside cabinet with a kidney dish, a glass with a bent glass straw, lily-of-the-valley; wall clock dia 0.36,
12 ticks, no numerals, seconds hand ticking; radiator; Nils's leather jacket folded on a chair. **Moves:** branch,
clock, a curtain edge.

### S7 KIOSK ON THE LAKE ROAD (27)
A board-and-batten kiosk 2.4 x 1.8 x 2.5 m at the origin; its serving hatch faces +z, 1.0 x 0.7 at y 1.0. A plank
shutter is hinged at the top and propped open on 2 sticks. Inside: a bare bulb `#ffc468`, shelves of bottle and jar
shapes. The man (Fable) is a dark shape backlit by the bulb. A gravel road `#b0a088` runs along z 3.5 with 2 ruts.
The lake and DUSK band behind. Props: a crate of 12 blank-capped bottles, a blank white gable board, a leaning
bicycle, a rubbish barrel. **Moves:** moths at the bulb, the campers
(Fable), birch leaves. At 2.2 s his arm pulls the shutter down; the warm spill on the road goes with it (B4).

### S8 DARK LAKE 1969 (28)
The water surface at y -0.25; the spot at the origin. Rings (3) grow to r 1.2 m over 2 s and fade; 3 bubbles pop.
Reeds stand at x -3. The far treeline is at z 200. Across the water the kiosk's bulb is a tiny warm point, with a
broken orange streak `#ffb050` in the water (it ties back to 27). Nothing floats and nothing is shown sinking.

### S9 LAB 2004 (29)
A bench 1.8 x 0.75, top y 0.92 `#eef2f4`. The room behind is cool `#b8cce0`, with shelves and a microscope shape. A
grey angle lamp `#7a8088` makes a warm pool r 0.5 m. The shoes stand on brown kraft paper `#c49a68`. A blank buff tag
`#e8d4a0` is tied to a lace with string. A rack of 6 tubes with blue caps `#3a6ad0`, a steel tray with tweezers. Swab: white
stick, cotton tip, in Fable's blue glove. **Moves:** motes, the swab, a slow push.

### S10 DOORWAY 2004 (30)
Birch-veneer door `#d6b47a`, brass handle, peephole, white frame; Nils on the threshold (z 0). Behind him the warm hall
(lamp `#ffc878`, a coat on a peg); in front the stairwell: terrazzo `#b8b4ac`, green dado `#a8c8b0`, frosted window
screen right. Chain cuffs: the ratchet arm swings shut in 0.15 s, recoils 2 px.

### S11 COURTROOM 2004 (31) and its floor (6)
Room 9 x 12 x 3.4 m; herringbone birch parquet `#d8b888` / `#b8946a` (rhymes with the canvas in 5); judges' table
on a 0.2 m dais at z 5.0..5.8, pale birch `#e0c48c`, three high-backed blue chairs `#2e4a8a`. On the table: a water carafe and glasses, a gooseneck microphone, blue folders (blank), and the
gavel on its block at (0.15, 1.15, 5.1). Nils's chair is at (-1.3, 0, 0.6) facing +z. Tall windows with white
blinds, left wall; corridor door in the back wall at x 2.2. **Moves:** motes, blinds; in 31 the door opens (shaft
`#fff6dc` on the parquet).

## 4. Props with states (props sheet: each one once at full-frame size, guide A10)
1. **TENT** `tent(K, t, {state, u, amp, bulge})`:
   - STANDING: the canvas breathes.
   - LAMPLIT (10): lantern on; Fable's 4 sitting silhouettes on the canvas.
   - SHAKE amp: the walls ripple 8-12 cm at 4-5 Hz (seeded per panel), the ridge sways +-6 cm, guy ropes jerk, one
     lake-side peg lifts 3 cm.
   - BULGE p: a soft dome up to 15 cm deep, shaded as a 4-stop radial.
   - SLIT (1): a 6 cm cone dent at 0.25-0.4 s, then a 2 px dark slit either side of the blade.
   - COLLAPSE u 0..1 (18, 33): at 0.3 s the front upright breaks at y 0.55 (pale raw edge 22 mm, splinters bent the
     way it falls). From 0.3-0.9 s the ridge drops front first, cracks at x 0.3, and the canvas slumps with a lag. From
     0.6-1.1 s the back upright leans to 35 deg and stays propped there, so the flat tent keeps a low hump at its west
     end. From 1.1-1.5 s it settles: an air puff lifts one corner 10 cm and drops it.
   - FLAT (3, 5, 20-22, 34): canvas 0.15-0.35 m over 3 low rounded humps (nothing showing); slack ropes, one peg out;
     Nils (Fable) on top, feet toward the flap at x 1.0.
2. **BIKES A/B:** a late-1950s 125 cc two-stroke shape: round headlamp nacelle, teardrop tank, sprung saddle and
   pillion pad, chrome mudguards; no badges. Key states: A is EMPTY from shot 9 on (Seppo pockets his key). B has its
   KEY_IN in 7-14 and is EMPTY from 14 on. 5 and 26 show both EMPTY.
3. **SHOES:**
   - PAIR (11): standing on the grass.
   - MARKS (19): two shoe-shaped flattened patches `#2e5a34`, no dew on them, dew sparkling all round; one bent blade
     springs slowly back up.
   - HIDDEN (25): on their sides, with stains.
   - EVIDENCE (29): aged leather with crack lines, stains faded to `#3a2418`, laces greyed `#b8ae98`, the blank tag.
4. **BLADE (shot 1 only):** only the tip, never more than 0.18 m showing. It rides the end of the shadow arm on the
   canvas. A 4-point glint (30 px, smaller than the blade, guide A9) shows once at 0.9 s. No blood, anywhere in the film.
5. **BINOCULARS:** 7x50 porro. The glint (12) is the chrome rim catching the low sun.
6. **BINOCULAR MASK (33):** two circles, r 520, centres (360, 1040) and (720, 1040); everything sharp. A 36 px
   eyecup ring `#1a2230` runs along the union edge. Outside the union is the barrel's inside, `#2c3e54` -> `#3a5068`
   upward (not black; it holds the caption). One faint internal reflection arc (white 10 %, 6 px) sits upper-left in
   each circle.
7. **LANTERN, KEY, CUFFS, GAVEL, KIOSK SHUTTER:** as in section 1. A prop moves only while a hand moves it (B2).

## 5. Frame 0 (shot 1, 0-2.6 s), DAWN
Read sentence: "four friends asleep in a tent; a man's shadow leans over them on the canvas and a knife tip comes
through above the girl's face".
- **Camera:** C (0.05, 0.70, -0.40) -> T (-0.85, 0.55, 0.80), f3 1150 (h 0.70 / d 1.5 / pitch -6); a push to C
  (-0.05, 0.68, -0.28) over 2.6 s with ease.
- **Measured on the projection:** Nils's head at ~(240, 1390), 205 px. Maila's head at ~(560, 1235), 150 px. Anja
  shows only as the back of her head and her braid at the left edge (her face is turned away; Fable).
- **The threat:** the killer is bent over the lake slope at x -0.75 with one arm up (Fable's pose, the same as 16).
  - His shadow covers the lake slope from its head centre at y 600-700 down to the sod line at y ~1060: 600 px or
    more.
  - The arm shadow leads straight to the blade tip at ~(600, 910), where the tip pushes through 0.4-0.9 s. Arm plus
    blade together are 500 px or more.
  - Shadow = darkest shape, blade = brightest; the hot spot sits behind the shadow's shoulder.
- **Moves:** canvas breath, shadow sway 1 cm, dent then tip, Nils's breath, the push. Mean 25 % or more.

## 6. Attack shots: what moves (2, 4, 17; also 18)
- **2:** the killer's back pressed to the lake wall (Fable), dark on the sunlit canvas, 640 px. SHAKE amp 1 from
  0.2 s; 9 dark birds (60-110 px, wings 6 Hz) burst from the west reeds at 0.5 s to the upper left; SHAKE stops at 1.2 s.
- **4:** arm shadows strike at 0.3 s and 1.2 s, each a 14 cm BULGE at contact; lantern swings +-14 deg; Anja's
  bag foot kicks 15 cm twice; jolts with the strikes, 14-22 px + 1.5 deg roll, decay 0.25 s, never 2 within 0.35 s.
- **17:** SHAKE amp 1.3; birds from both reed beds beyond. The killer is NOT drawn (behind the tent).
- **18:** full COLLAPSE; a mist bank from the lake covers z > 1.2 at 85 % by 1.1 s, the whole tent at 40 % by
  2.0 s. Killer not drawn (in the mist). From 1.5 s only mist and reeds move.

## 7. Shots (C -> T in the set's metres; "must read" wins over the numbers)
| # | set, light | camera C -> T, f3 (h / d / pitch) | move, what lives | must read |
|---|---|---|---|---|
| 1 | S1 DAWN | section 5 | section 5 | section 5 |
| 2 | S2 DAWN | (0.9, 0.45, 3.7) -> (-0.5, 0.85, 1.0), 1250 (0.45 / 3.1 / +7) | section 6; push 4 % | killer 640 px, head ~(710, 720) |
| 3 | S2 MORNING FLAT | (3.4, 4.4, 3.0) -> (0.2, 0.15, 0.1), 1000 (4.4 / 6.1 / -45), push to (0.9, 1.3, 0.8) -> (0.15, 0.15, -0.25), 1400 (1.3 / 1.7 / -42) by 2.4 s | gulls over the lake, last mist on the far shore | flat tent 60 % width at the start; Nils's hand 150 px at the end, fingers twitch |
| 4 | S1 DAWN | (0.85, 0.75, -0.8) -> (-0.4, 0.85, 1.0), 900 (0.75 / 2.2 / +3) | section 6 | arm shadows 500 px |
| 5 | S2 MORNING FLAT | 0-1.1 s: 14's camera at f3 1250; 1.1-2.4 s: pan and push to (2.1, 1.0, 1.1) -> (1.0, 0.12, 0.2), 1100 (1.0 / 1.7 / -32) | low string; birch shimmer | empty ring 150 px; ends with the feet centred at (560, 1250), pair 420 px wide (match for 6) |
| 6 | S11 COURT | 0-1.3 s: (-1.3, 0.30, 0.05) -> (-1.3, 0.15, 0.85), 1100 (0.30 / 0.8 / -11); 1.3-2.8 s: crane over his shoulder to (-0.9, 1.5, 1.4) -> (0.15, 1.2, 5.1), f3 1100 -> 3000 (1.5 / 3.9 / -4) | gavel down at 2.2 s (a judge's hand, Fable), dust motes | ankles at the same spot and size as 5's end; gavel 220 px |
| 7 | S3 GOLD | (0.9, 0.6, 8) -> (0, 0.9, 0), 1100 (0.6 / 8.1 / +2) | bikes ride from z -12 to 6, passing on screen left | riders 640 px tall at the end, faces 150 px |
| 8 | S2 GOLD | (-8.3, 1.45, -3.0) -> (-6.2, 1.2, 1.0), 1100 (1.45 / 4.5 / -3) | Nils at (-7.2, 0, -1.6), Maila at (-6.6, 0, -1.2); Seppo and Anja push A at (-5.2, 0, 0.2); lake glitter | Nils and Maila heads 180 px; the lake 30 % of the frame |
| 9 | S2 GOLD | (2.9, 1.2, 2.4) -> (2.5, 1.0, -1.2), 1200 (1.2 / 3.6 / -3) | key into Seppo's pocket; the birch branch at (1.8, 2.8, -3.4) dips 12 deg at 1.4 s | key and hand 150 px; dark forest edge behind |
| 10 | S2 NIGHT_BLUE | (-3.0, 1.5, -7.5) -> (0, 0.7, 0), 1500 (1.5 / 8.1 / -6) | pines at the frame edges; lamp out at 1.8 s over 3 frames, the silhouettes go with it; moths | tent 425 px wide |
| 11 | S1 NIGHT_BLUE | (0.35, 0.7, 0.62) -> (1.3, 0.1, 0.3), 1000 (0.7 / 1.2 / -31), pan by 1.2 s to (-0.85, 0.2, 0.5) (0.7 / 1.3 / -23) | the wick ember fades over 1.5 s with a smoke curl; north glow through the gap | shoes 270 px; faces 165 px |
| 12 | S4 DAWN | (-0.3, 1.4, 100) -> (0, 1.1, 0), 6800 (1.4 / 100 / 0) | glint pulses at 0.6 s and 1.5 s (0.3 s each); mist | tent 150 px at ~(540, 1000); glint at ~(115, 1180) |
| 13 | S2 DAWN | (-1.2, 0.30, -4.2) -> (-1.6, 0.2, -5.9), 1400 (0.30 / 1.7 / -3) | 2 steps out of the pines; dew knocked off, dark prints left | boot 260 px, soles on the ground line |
| 14 | S2 DAWN | (3.33, 1.30, 0.70) -> (3.3, 0.98, 0.35), 1500 (1.3 / 0.5 / -42) | gloved hand (Fable) in from the top right; key out at 1.2 s; dew on the chrome | ring 200 px, key 260 px |
| 15 | S1 DAWN | (0.10, 0.48, -0.55) -> (-0.85, 0.40, 0.55), 1300 (0.48 / 1.5 / -3) | the shadow (legs and torso walking) slides right to left over 1.4 s | Nils's face 300 px; shadow 500 px |
| 16 | S1 DAWN | (-0.35, 0.55, -0.85) -> (-0.7, 0.55, 0.9), 1150 (0.55 / 1.8 / 0) | the shadow stops and bends, arm rising; Anja's eyes open at 1.2 s | Anja's face 350 px low left; shadow head y 640 or lower |
| 17 | S2 DAWN | (1.8, 1.25, -8.2) -> (0, 0.75, 0.3), 1600 (1.25 / 8.7 / -3) | section 6 | tent 460 px wide |
| 18 | S2 DAWN | (3.6, 0.8, -3.0) -> (0, 0.5, -0.1), 1300 (0.8 / 4.6 / -4) | section 6 | front pole break 150 px |
| 19 | S2 DAWN | (1.95, 0.40, 0.75) -> (1.32, 0.0, 0.27), 1200 (0.4 / 0.9 / -27) | a dew drop falls from the canvas corner; mist | each mark 380 px long |
| 20 | S2 MORNING FLAT | (-0.5, 1.5, -2.6) -> (-5, 1.4, -2.9), 1500 (1.5 / 4.5 / -1) | the carpenter (Fable) walks along the path and stops dead at x -2.2 at 1.6 s | head 190 px, eyes y 780 or lower |
| 21 | S2 MORNING FLAT | (-2.6, 1.85, -3.1) -> (0.2, 0.2, 0.2), 1200 (1.85 / 4.6 / -21), push 0.8 m | his shoulder enters from the left edge; Nils's chest breathes (Fable) | Nils 600 px long |
| 22 | S2 MORNING FLAT | (5.5, 2.4, -6.5) -> (0.5, 0.4, -0.5), 1000 (2.4 / 8.1 / -14), tilt to (3.0, 0, -3.6) (2.4 / 4.5 / -32) | 2 police cars (black `#1e2028`, white roof, unlit blue lamp) at x 7-12, z -4; crowd (Fable) over the shore; trampled mud `#6a4a30` with overlapping chevron sole prints | prints 200 px each at the end |
| 23 | S6 HOSPITAL | (0.55, 1.25, 0.1) -> (-0.1, 0.95, -1.3), 1500 (1.25 / 1.6 / -11) | clock ticks; the branch | face 210 px; window in frame |
| 24 | S6 -> S2 DAWN | 0-0.9 s eyes: (-0.05, 1.0, -1.0) -> (-0.05, 0.95, -1.65), 1300 (1.0 / 0.7 / -4); hard cut to (5.9, 1.25, -0.6) -> (8.4, 1.2, -1.6), 1200 (1.25 / 2.7 / -1) | the figure (Fable, black) stands between 2 trunks against bright mist; red points `#ff3030` (core 24 px, halo 110 px) fade in over 4 frames at 1.1 s and hold; ONE cut only | figure 760 px tall |
| 25 | S5 MORNING | (0.7, 1.6, -2.4) -> (0, 1.2, -10), 1000 (1.6 / 7.6 / -3); crane down by 2.0 s to (0.45, 0.75, -0.7) -> (0, 0.08, 0), 1100 (0.75 / 1.1 / -39) | the hand (Fable) lifts the moss mat | shoes 300 px |
| 26 | S2 MORNING FLAT | as 14 | crowd legs pass behind (Fable); a helmet strap swings | ring empty, 200 px; A's nacelle upper left, also empty |
| 27 | S7 DUSK | (-2.2, 1.5, 6.5) -> (0, 1.5, 0.9), 1300 (1.5 / 6.0 / 0) | campers on the road, kept in the lower third and never over the hatch; shutter down at 2.2 s | the man's head and shoulders 300 px |
| 28 | S8 DUSK | (0, 0.55, -4.0) -> (0, -0.25, 0), 1100 (0.55 / 4.1 / -11) | rings, bubbles, the kiosk streak | rings 300 px or more |
| 29 | S9 LAB | (0, 1.35, -0.75) -> (0, 0.92, 0.05), 1200 (1.35 / 0.9 / -28) | the swab touches the stain at 1.5 s | each shoe 360 px |
| 30 | S10 STAIR | (0.1, 1.3, 1.05) -> (0, 1.45, 0), 1350 (1.3 / 1.1 / +8) | cuffs click at 0.8 s | face at y ~800, 250 px; cuffs at y ~1690, 400 px |
| 31 | S11 COURT | (-1.9, 1.3, -0.4) -> (0.9, 1.5, 4.6), 1250 (1.3 / 5.7 / +2) | the judges rise 0.4 m (Fable); Nils bows; the door opens at 2.4 s, its light behind his head | Nils's head 235 px |
| 32 | S4 DAWN | (2.6, 0.75, 70.6) -> (2.0, 0.3, 68.5), 1100 (0.75 / 2.2 / -12), pull back and rise to (3.6, 1.6, 71.8) -> (1.6, 0.3, 67.8) (1.6 / 4.7 / -16) by 1.8 s | starts on the glint at the screen spot it had in 12; reeds and mist | both boys' heads 150 px, from behind |
| 33 | S4 POV | (2.0, 0.45, 69) -> (-0.2, 0.7, 0), 16000 (0.45 / 69 / 0), inside the mask | 0-0.8 s SHAKE in the mist band (0.9 m high); 0.8-1.6 s COLLAPSE; 2.4 s the man rises from the mist at (-0.5, 0, 1.7) (Fable, the blond hair the only light note); 3.0-4.5 s he walks calmly toward -z into the trees; hand shake +-10 px at 7 Hz plus a drift of +-20 px | tent 510 px; man 430 px (story: far away; Fable to confirm) |
| 34 | S4 DAWN | (2.3, 0.35, 66.9) -> (2.0, 0.40, 68.5), 1100 (0.35 / 1.6 / +2); from 1.4-3.2 s an arc over their heads to (2.4, 1.4, 70.2) -> (0, 1.0, 0), f3 1100 -> 2400 (1.4 / 70 / 0) | the binoculars lower at 0.4 s; the last frame is the FLAT tent with birches and pines moving; cut to black on the trees | faces 260 px |

## 8. Self-check sheets (brief step 2, guide A12) and asks to Fable
- **Sheets:** each set per light state with Fable's people at true scale; frame 0 and 33 full size; props sheet
  (tent 6 states, bikes KEY_IN/EMPTY, shoes 4 states, blade, binoculars, mask, cuffs, gavel); phone sheet (360 x 640);
  measuring pass (sizes, eye lines, mean + near-black per DAWN/NIGHT_BLUE/DUSK still); 12 fps strips of 1 (0-2.5 s),
  2, 4, 17, 18, 24, 33 with the flash numbers.
- **Out of love:** the darned patch, the mug on the peg, the lily-of-the-valley by the hospital bed.
- **Asks to Fable:** (1) the killer's true outline in 3 poses (walking, bent with one arm up, standing far), which
  `shadowOnCanvas` projects; (2) Anja and Seppo turned away in frame 0; (3) clothes that do not clash with the bags
  (rust, olive, mustard, navy) or bikes (red, teal); (4) helmets; (5) Nils's breath readable at 600 px; (6) hands:
  key glove (14), moss (25), swab glove (29), judge's gavel (6); (7) the boys from behind and faces at 260 px.
