# Gardner heist: sets, props and light (Opus design spec, 3 Dec 2026, for STORY.md v2)

People: DESIGN-PEOPLE.md (Fable). Shots: STORY.md v2 (38 rows, 19 dropped, 35b added). The builder types this in, and
nothing here is optional. If a number here and a read on the phone sheet disagree, the read wins: fix it and write the
change down (guide A13).
**Files (one owner each).** New lib `tools/svg2d/lib/crime-heist-sets.mjs` (prefix GH, sets + props + light, this spec).
Fable's people go in `crime-heist-people.mjs`. Architecture is the Villisca one: kit `./oldcel.mjs` (ink, shape, poly, tube,
glint, grain, masonry) + `./oldcel3d.mjs` (mkCam, P3, face3, card) + `./crime-hk-rooms.mjs` (lit-room kit, decal, dustFall).
Every 3D set is `fn(K, t, o) -> SVG`, every close-up is `fn(t, o) -> SVG` in frame px, and there are `CAMS` + `shotCam(id, u)` +
`shot(id, u, t, over)` as in crime-villisca.mjs l.1147-1160. Deterministic: h2() seeds + t only. NO LETTERING anywhere
(B12): no signs, no EXIT box with words, no labels, no digits on the VCR, phone or clock. Ink `#1c1a28` (Villisca's
blue-plum). Finish: `tools/svg2d/oldcel-finish.mjs` (the same grain, vignette and gate weave as the approved Villisca sheets).
**Units.** World in metres: x right, y up, z forward (away from the default camera). Camera = `mkCam(C, T, f3)`: C =
position, T = look-at, f3 = focal in px (frame 1080x1920; f3 1500 = 39.6 deg horizontal FOV). Size check: px = metres x f3 / distance.
Moves are written `a -> b` and run over the shot (ease inOut unless noted). People heights assumed by the marks (Fable's
heights win; re-check the marks if they change): young guard 1.78, second guard 1.80, taller cop 1.88, shorter cop 1.74.

## Reuse map (import, do not copy, unless marked COPY)
| from | what | used for |
|---|---|---|
| crime-bus.mjs l.152 `beam3(K, from, dir, len, ang, t, o)` | flashlight cone: 3 nested hulls + motes | every torch (kit below), with our `col` |
| crime-bus.mjs l.127 `lamp()`, `lumB`, `bandB`, `cardLight`, `bsh` | spot-lamp toning, cards toned by lamps | torch-lit rooms (Dutch, Short Gallery, office) |
| crime-villisca.mjs `MODES` pattern, `grade`, `pool3`, `softPlane`, `motes`, `doorLeaf`, `casing`, `glove` (l.1331) | grade + pools, door, gloves for inserts | all interiors; the green side door is `doorLeaf` with our panel layout |
| crime-watcher.mjs `tube3` l.99, `box`/`obox`/`plane3`, `mkSh` | pipes, columns, poles, boxes | steam pipes, columns, lamp post, easel |
| crime-watcher.mjs `car3` l.580 | car body from a side profile | COPY into GH as `car3h` with a new `hatch` kind (CARS is not exported); the watcher lib stays untouched |
| crime-setagaya.mjs `glow` l.88, `patch`/`castOn` l.90-93, `decal` l.99, `standee` l.106, `swivel3` l.1355, `wallClock` l.700 | screen glow, crisp moon patches through windows, flat cards on walls, office chair, clock with ticks | monitors, roundel moon patches, posters and plaques, office chair, lobby clock |
| crime-walls.mjs `tvScreen` l.597 (scanlines + grain + rolling bar idea), `pegboard` l.575, `torch` l.605 | CRT noise, tool wall | the CCTV feed treatment, basement pegboard |
| crime-closet.mjs `wallet` l.768, `cup` l.767, FEED look l.1405 (grey-green, grainy, every 3rd frame) | base shapes + the feed's frame-hold rhythm | wallet (redrawn bigger, 1990 bifold), CCTV feed |
| crime-hk-rooms.mjs `dustFall`, `candle` l.232 | falling dust, candle | shot 16, shot 37 |
| crime-axeman/villisca `deskLamp` | green-shaded brass lamp | the security chief's desk (shot 31) |
| crime-watcher.mjs `paintCan` l.477 | can with drips, no text | basement shelf |
New in GH: every set below, the artworks, gilt frames, cut edges, shards, sensor, CCTV monitor, buzzer panel, alarm
button, VCR + tape, dot-matrix printer + fan-fold paper, boiler, Boston lamp post, hatchback, headstones, torchere.

## Light and colour
**MODES** (Villisca format: hot, dark, amb, grade colour, grade amount, glow):
| mode | hot | dark | amb | grade | amt | glow | used in |
|---|---|---|---|---|---|---|---|
| lobby | #ffd890 | #1c2a4e | 0.08 | #46648e | 0.46 | #ffb35a | 1-3, 5-11, 22b, 28a |
| street | #e8f2ff | #1a2846 | 0.07 | #3a5a8a | 0.52 | #cfe4ff | 2 (beyond the door), 28b, 32 |
| basement | #ffc070 | #1e2436 | 0.10 | #4a5a7a | 0.40 | #ffb050 | 12-14, 16, 18 cuts, 29, 30 |
| court | #d8eaff | #1c3554 | 0.10 | #3a6a92 | 0.50 | #cfe4ff | 15, 22a |
| gallery | #e6eeff | #241a34 | 0.07 | #40507e | 0.45 | #ffc070 | 4, 17-21, 23, 36, 38 |
| blue | #cfe0ff | #1a2650 | 0.09 | #3a5a96 | 0.48 | #cfe0ff | 24, 25 |
| memory | (blue, grade pushed) | #2a3456 | 0.12 | #7a8ab0 | 0.55 | - | 27, 28 (flashback: saturation -25 %, vignette +20 %) |
| office | #cfe0ff | #1e2640 | 0.09 | #46648e | 0.42 | #ffcf7a | 31 |
| morning | #fff0d8 | #6a7488 | 0.30 | #c8c0b0 | 0.10 | #fff0c8 | 33a (stair top), 33b |
| rain | #cfe4ff | #18263e | 0.08 | #3a5a7a | 0.55 | #ff7a3a | 35 |
| candle | #ffcf7a | #1a1830 | 0.06 | #3a4a72 | 0.50 | #ffb35a | 37 |
| plain | #ffcf7a | #1e2638 | 0.10 | #2e3a54 | 0.40 | - | 35b |

**Who carries which light (fixed for the whole film, B4).** The thieves' torches are COLD white #e6eeff with a blue-white
lens glare (the "real danger" glare). The guards' torches (shots 9, 27, 33a) and the museum's own lamps are WARM #fff0c4.
In 33a the morning stair is warm daylight, so it can never read as shot 30's cold beam. Each room has one warm practical
you can point at: the lobby gooseneck lamp, the basement caged bulb, the courtyard cloister lantern, the Dutch Room wall
sconces (night setting, 25 %), the chief's green desk lamp, the hatchback's tail lights + the door's caged bulb outside,
the grave candle, Isabella's torchere.

**Measured reference (the approved Villisca v2 sets sheet, cells measured with the A8 one-liner, 3 Dec):**
kids-room-moon 35 % / 4 %, down-room-night 30 / 16, attic-lamp 28 / 4-7, sheet-close 27 / 8, house-night 27 / 22,
depot-night 33 / 8, lamp-close 35 / 9, hall-night 20 / 28 (the darkest one that passed), track-moon 22 / 23. Mornings 49-59 / 0-2.
So: our night stills aim at **26-34 % mean luminance, near-black (< 16 %) 4-20 %**, with these per-set targets. They are targets.
The builder measures each hero still and writes the value next to it (A12); a still outside its band goes back.

| set / state | mean target | near-black max | brightest thing, and where it sits on screen |
|---|---|---|---|
| Lobby night (frame 0 and 1-10) | 30-34 % (>= 25 % in the first 8 s) | 12 % | the CCTV screen, y 560-1040 |
| Lobby door open (2) | 30-36 % | 15 % | the door opening with the street lamp, y 520-1200 |
| Basement bulb (12-14, 16, 29, 30) | 26-30 % | 20 % | the bulb pool on the taped heads, y 700-1100 |
| Courtyard (15, 22a) | 28-32 % | 15 % | the crossing cones and moonlit arches, y 650-1100 |
| Dutch Room heist (17-21) | 25-30 % | 22 % | the torch pool on the canvas or frame |
| Dutch Room today (4, 36, 38) | 25-28 % (4 is inside 8 s: >= 25) | 20 % | the torch pool on the gilt and cut edges, y 650-1050 |
| Short Gallery (23) | 26-30 % | 20 % | the torch pool on the brass plate or the eagle |
| Blue Room (24, 25, 27) | 26-30 % | 18 % | the moon stripe on the wall + the Manet's cream, y 700-1150 |
| Office (31) | 27-32 % | 18 % | the gilt frame under the torch, or the VCR face |
| Street (28b, 32) | 24-28 % | 25 % | the lamp's reflection on the wet road + the lit door |
| Morning (33) | 33a 30-36 %, 33b 45-55 % | 10 % / 2 % | the daylight shaft |
| Graves (35) | 22-26 % | 28 % | the stones' wet tops, the rim light |
| Isabella (37) | 24-28 % | 28 % | the candle pool across her eyes, y 700-1000 |
| Plain (35b) | 22-26 % | 30 % | his lit cheek |

Value ladder rules from guide A8 hold everywhere: moon patches #b9cdf0-#cfe6ff, warm pools about 250 px, soft radial with 4+
stops, lit to shadow 2:1 or more, near-black #0a0a1e / #101c26 only inside real holes (the console kneehole, the stair void,
the hatch interior).

## Flashlight kit (GH.torch)
- **Prop `maglite(o)`** (1990 D-cell Maglite): body 0.25 m long, dia 0.05, black anodised #1e1e24 with a knurled grip band (12 short
  ink ticks per row, 3 rows, scattered not aligned), a chrome bezel ring #c8ccd4 dia 0.06, lens disc #fff6dc when on. Grip point =
  the knurl centre, 0.08 m from the tail. The hand closes round it with the thumb on the far side (B2).
- **Cone** = crime-bus `beam3(K, lensPos, dir, len, ang, t, {col, k, motes, seed})`. Thieves: col #e6eeff, ang 0.16 rad
  (9 deg), len 3-8 m, motes 34, k 1. Guards: col #fff0c4, ang 0.18, motes 28. The hulls keep beam3's ops (0.13 / 0.16 / 0.22, screen blend).
- **Landing pool** = villisca `pool3` on the hit plane, radius tan(ang) x distance, 4 stops: centre #fff6dc op 0.55 -> 0.35 at 0.5 r ->
  0.12 at 0.85 r -> 0 at r, offset 10 % toward the near side. Out of love: the Maglite "hole", a slightly darker disc at 0.15 r
  in the middle of the pool (op -0.08), and a warm-orange rim at 0.9 r on the guards' beams only.
- **Dust in the beam**: beam3's motes, plus 6-10 bigger slow flecks (r 3-5 px, op 0.5) that drift up 20 px/s in the inner cone.
- **Glare**: when the lens is within 15 deg of the camera axis, draw a lens disc (r 30 px) + a glare (r 110 px op 0.55) + 6 thin rays
  up to 220 px long. The holder behind it gets 20 % darker (silhouette) with a 3 px cold rim #8fa6d8.
- **Sweep**: a sweep is a rotation of `dir` (max 60 deg/s; a sweep that "finds" something eases out over 0.25 s and holds).
  Pools on surfaces always move with it. A torch that turns away takes its pool with it in that frame.

## SET 1: LOBBY + GUARD DESK at the side entrance (LB: shots 1-3, 5-11, 22b, 28a)
Room x -2.6..2.6, z 0 (street wall, door) .. 5.6 (back wall), floor y 0, ceiling 2.9: 0.6 m acoustic tile grid with one
fluorescent panel OFF and one night panel ON at 25 % (cold #d8e8ff) at [-1.5, 2.9, 2.0].
- **Floor**: 0.3 m vinyl tiles, two tones (day #b8ab92 / #9a8c74; the grade takes them to night), a dull wax sheen band,
  a worn paler path from the door to the console (placed once, A9). A black ribbed rubber doormat x -0.6..0.6, z 0.05..0.95.
  After shot 2: wet boot prints (darker glossy sole shapes, 0.30 m, eight of them) from the mat to the console front, from 2 onward.
- **Walls**: painted cinder block (courses 0.2 m, joints 0.4 m, `masonry` with no cracks) cream #d8ccb0, a painted brown dado
  stripe #7a5a3a at y 0.90-1.00, skirting #4a3a30.
- **THE SIDE DOOR** in wall z 0: opening x -0.5..0.5, y 0..2.15, in a steel frame. A bottle-green steel door #2f5a4e (the SAME
  green in every angle, A8), hinged at x -0.5, opening inward up to 95 deg (param `door` 0..1). Wired-glass panel x -0.3..0.3,
  y 1.25..1.85 (diamond wire mesh 3 px, 25 mm pitch, op 0.35), a vertical steel pull handle inside at x +0.38, y 0.85..1.25
  (GRIP POINT [0.38, 1.05, 0.08]), a brass thumb-turn deadbolt at [0.40, 1.30, 0.04], a scuffed brass kick plate (0-0.25 m, wear
  at the lower right corner), a door-closer arm at the top. A plain red-box ceiling light over the door (no letters).
- **Console** (1970s reception desk, veneer #8a5a34 / shade #5e3a22, top laminate #cdb88e): front panel at z 3.55 (facing the door),
  x -1.3..1.3; transaction ledge y 1.08 (z 3.55..3.85); guard-side work surface y 0.76 (z 3.85..4.45); kneehole x -0.55..0.25.
  Everything on the work surface (world positions):
  - **CCTV monitor** (frame 0 subject): a 9-inch mono monitor, housing x -0.60..-0.30, y 0.86..1.13, z 3.90..4.20, warm grey
    #9a9a94 with a vent grille on top, two small knobs; on a riser box (x -0.62..-0.28, y 0.76..0.86). Screen face at z 4.20,
    x -0.575..-0.325, y 0.905..1.095, rounded corners, a bulge sheen. Feed: see `cctvFeed` below.
  - **Buzzer panel** in FRONT of the monitor: a sloped grey steel box x -0.62..-0.28, z 4.22..4.38, top y 0.80 (front) -> 0.84 (back).
    On it (F1, camera looks toward -z so screen right = world -x): the **door buzzer**, a black square bezel 0.069 (190 px) with a cream mushroom
    button r 0.0185 (105 px), 0.015 high, at [-0.53, 0.835, 4.30] (BUTTON TOP = the thumb's contact point, screen ~x 640, y 1385); the **bell LAMP**, a faceted
    red jewel dome 80 px in a 100 px chrome bezel raised 0.02 m at [-0.36, 0.845, 4.26] (screen ~x 200, y 1250; a 6 px pale nick, no arrow; glow r 90 px + a red wash
    on the monitor's lower bezel when on); two small black toggles at x -0.305. In frame 0 the panel lands below the screen (y ~1280).
  - **Phone**: beige push-button desk phone (blank keys, a coiled cord to the wall) at [-0.95, 0.76, 4.15].
  - **Gooseneck lamp** (THE warm practical, F1: on the hand side): base [-0.90, 0.76, 4.05], head (cone shade, warm rim) at [-0.72, 1.03, 4.22] pointing
    down, its shade entering at the right edge (y ~930-1130); light point [-0.70, 0.93, 4.22], col #ffcf7a; a warm desk pool centred at screen (800, 1520) on the buzzer and the hand.
    In frame 1 also: a mug rim + steam lower left [-0.32, 0.76, 4.42], the logbook corner + coffee ring + pen along the bottom edge [-0.63, 0.765, 4.55], a key ring on the riser's
    hand-side ledge [-0.65, 0.866, 4.10], a paper cup on the monitor [-0.48, 1.13, 3.98], 2 toggles. Its pool covers the logbook and the work surface's guard edge, and spills
    onto the floor behind the chair (z 4.5-5.2), which is what lights shots 6 and 7 from behind.
  - **Logbook** (open ledger, ruled pale-blue lines, handwriting as slanted pen strokes per A10, a coffee-ring stain) at
    [0.20, 0.765, 4.22], 0.42 x 0.30, turned 8 deg, a ballpoint pen across it.
  - **Mug**: brown glazed, a chip on the rim, r 0.045 h 0.095, at [0.72, 0.76, 4.28]; a thin steam curl at 1:24 a.m.
  - **Radio**: a black walkie-talkie brick (0.07 x 0.20 x 0.045, stubby antenna 0.15, a green charge LED) in its charger at [0.95, 0.76, 4.08].
  - A paperback face down on the ledge [0.90, 1.08, 3.70] (cover = a plain colour block), a ring of keys on the ledge [-0.9, 1.08, 3.72].
  - Out of love: a **green paper shamrock** (6 cm, St Patrick's night) taped by one strip to the monitor's top-left corner.
- **Red alarm button** (shots 6-7): a grey steel box 0.08 x 0.08 x 0.05 hung UNDER the work surface's guard-side lip at
  [0.00, 0.70, 4.40], facing the guard and a little down, a red mushroom cap dia 0.05; grey conduit runs off along the underside to
  the left; a dust bunny on the conduit, a dried gum blob on the underside (both small, dark, below the button).
- **Chair**: setagaya `swivel3` at [-0.25, 0, 4.95], seat y 0.48, facing -z. Shot 22b: pushed back to z 5.15 and turned 70 deg.
- **Back wall z 5.6**: `wallClock` (white face, 12 ticks, black hands, no numbers) at [0.9, 2.15, 5.58] r 0.16 showing 1:24; a cork
  board [-0.9, 1.55, 5.58] 0.9 x 0.6 with blank pinned sheets and a **postcard of The Concert** (the Vermeer that will go, a
  1-inch picture card: the art sheet's Concert at postcard size); a steel key cabinet at x -1.9; the guard's denim jacket on a hook [1.9, 1.7, 5.58].
- **Right wall x 2.6** (where the guards are put): bare cinder + the dado stripe; a fire-alarm pull box (red, no text) at z 1.3,
  y 1.3; an extinguisher on a bracket at z 1.0, y 0.40-0.95. **Corridor mouth** in this wall: z 4.0..5.2, y 0..2.3.
- **Left wall x -2.6**: a wooden visitors' bench z 1.0..2.6; a framed print of a Venetian canal (a picture, no text) at y 1.6, z 1.8; coat hooks.
- **Corridor (CR, shot 9)**: x 2.6..14, z 4.0..5.2, h 2.7; long linoleum with a sheen streak, cinder walls with the dado stripe,
  a steel drinking fountain at x 6 (z 5.15 wall), a red fire-hose cabinet with a glass door at x 9, caged ceiling lights OFF, the
  far end turning left into dark (#101c26, the only near-black).
- **Light states**: `night` = ambient blue + gooseneck pool + monitor glow (setagaya `glow`, #b8c8b0 r 200 op 0.35 toward the guard)
  + the bell's red pulse (glow r 90 px #ff3a2a op 0.5 when on) + a cold patch through the door's wired glass (`castOn`, the glass shape +
  its mesh, #b9cdf0 op 0.35, on the floor at z 0.4-1.4). `open` = night + the door opening's street light: a lit trapezoid on the
  floor from the door to the console (cast from the far street lamp at [0.4, 4.2, -9.5]: x -0.5..0.5 at z 0 widening to
  x -0.75..0.7 at z 4), #cfe4ff op 0.45, with the cops' cast shadows in it (their own outline: caps, A8). The patch narrows with
  the door and is gone the frame it shuts (B4). `empty` (22b) = night, the chair turned, nobody in the room.

**CCTV feed (`cctvFeed(t, o)`, the frame 0 screen)**: a high, fixed camera over the outside of the side door, looking down 40 deg:
the wet brick sidewalk, the green door's hood, the Boston lamp post top-left on screen with a white glare blob, and the two
cops (the people lib's monitor card, handed in as `o.feedCard` and CLIPPED with the feed, scanlines and rolling bar to the screen quad: both men head and shoulders,
front view from 15 degrees above, COP_T right and a head higher with the crook; the set draws the BACKGROUND only; old text: cap crowns, peaks with badge glints, moustaches under the peaks; the shorter one's moustache
sits 4 deg crooked and 3 px low on one side; caps fill the middle third of the screen, each cap >= 110 px wide on the final
frame). Treatment: desaturate to grey-green (#2e3a34 .. #c8d4c0), 4 px scanlines op 0.18, grain (walls `tvScreen` dots), a
60 px rolling bar moving down at 0.35 screen-heights/s, a 1 px blur, a vignette, and the picture updated every 3rd frame
(closet FEED rhythm). At 1.2 s in shot 1 the cops step toward the door and out of the screen's bottom (the door is opening).
22b: the same feed, empty and still (rain spots only).

## SET 2: STREET outside the side door (EX: shot 2 beyond the door, 28, 32)
The facade is the plane z = 0 (the outside is z < 0). Facade: brown-pink brick #6a4a48 (night) in Flemish bond, a granite stone
surround round the green door (0.18 m), a small copper hood over the door going verdigris (#4a7a6a), a **caged bulb fixture** over
the door at [0, 2.45, -0.12], warm, ON (the exterior's warm source).
- Sidewalk z 0..-2.6: wet brick herringbone #5a3a40 with puddles (each holds the lamp's reflection, ripple slices 4-12 px),
  granite curb z -2.6 (0.15 high, a pale wet top edge). Road z -2.6..-10: wet asphalt #2a3446, long vertical reflection streaks
  under each light, broken by ripples; a storm drain grate at x 1.2. Far side z -10..-12: a low iron fence and the bare trees of
  the Fens (ink silhouettes, a mist band y 0.5-1.6, op 0.35). A far window across the road with a paper shamrock garland (a shape only).
- **Boston lamp post**: a cast-iron fluted base, slim shaft to 4.2 m, a four-pane lantern head; mercury light, COLD #e8f2ff, at
  [3.4, 0, -2.3]; a second one across the road at [0.4, 0, -9.5] (it lights the door patch in shot 2). A parking meter (single
  head, a red flag, no text) at [1.8, 0, -2.45]. A crushed paper cup and a green paper party hat in the gutter (St Patrick's night).
- **Hatchback** (`car3h`, kind `hatch`): a small early-80s hatchback, dull maroon #5e2a30, chrome-less black bumpers, length 3.95,
  hw 0.82, profile (u from the rear, v height): [[0,0.36],[0,0.98],[0.08,1.06],[0.55,1.33],[1.95,1.36],[2.50,1.02],[3.85,0.90],
  [3.95,0.75],[3.95,0.36]], sloped hatch glass u 0.08..0.55, wheels at u 0.65 and 3.25 (r 0.29), tail lights 0.15 x 0.08 each side
  (#ff3a2a, glow r 60 px, red reflection streaks 6-8 px wide x 200-300 px long on the wet asphalt). Parked at the curb: centre
  [-2.2, 0, -3.5], nose toward -x, the rear at x -0.22. Param `hatch` 0..1 (the hatch door lifts on two struts, the inside
  near-black with a pale carpet edge), `go` 0..1 (pulls away along -x, eased in: x -2.2 -> -14), an exhaust puff (pale, rises 40 px, fades 0.6 s).
- Rolled canvases (prop `canvasRoll`): tubes 1.1-1.4 m x dia 0.12-0.16, painted side IN, so the outside is pale raw linen #d8c8a0
  with a dark painted rim at each end and a frayed cut edge spiralling along it: pale tubes against the dark coats.

## SET 3: BASEMENT (BS: shots 12-14, 16, 18 cuts, 29, 30, 33a)
Room x -3.0..3.0, z 0..5.0, floor y 0; ceiling = joists 0.05 x 0.20 every 0.4 m (along z) with the floorboards above at y 2.45
(gaps between boards = the dust source in 16). Walls: old red brick #9a5a44 (night #4a3a52 in shadow, #b07a58 in the bulb pool),
whitewash flaking to y 1.2; concrete floor #6a6660 with a floor drain at [0.4, 0, 2.0], a damp tide-line stain (15 %, A9).
- **Steam pipes**: a main overhead along z 4.6 at y 2.10, x -3..3, dia 0.15, lagged white #d8d2c4 with canvas bands and two
  red-painted rings; a vertical riser lagged at [-1.4, *, 4.75]; THE LOW RETURN PIPE bare cast iron #4a4a52 with rust blooms, dia
  0.075, along the back wall z 4.84 at y 0.42 from x -2.8 to x 0.6, on three iron hangers (x -2.0, -0.9, 0.3) that rattle; a gate
  valve with a red handwheel r 0.09 at x 0.10. **The drip**: a leaking flange on the main at [-0.85, 2.02, 4.60] -> drops (6 px
  streaks, every 0.9 s) into a rusty coffee can (plain yellow with a black band, no text) at [-0.85, 0, 4.45], rings in the water.
- **Workbench**: maple top x 1.0..2.6, z 4.20..4.95, y 0.90, scarred, angle-iron legs at the 4 corners (front-left leg at
  [1.05, *, 4.25] = guard 1's cuff point), a bench vise at the left end, a clamp work-light (aluminium reflector, OFF), a coffee
  can of screws, a screwdriver lying at the front edge (it rattles in 18). Above: crime-walls `pegboard` (1000 px = 1.6 m,
  mpp 0.0016) at x 1.0..2.6, y 1.1..1.9, with one tool outline EMPTY. A shelf with watcher `paintCan`s and a fuse box (grey, no text).
- **Boiler**: a cast-iron sectional boiler x -3.0..-1.9, z 1.2..3.0, h 1.6, green-black #2e3a34 with rust; burner door facing +x
  with a round sight glass r 0.05 at [-1.9, 0.45, 2.1] glowing #ff8a3a (flicker 0.85-1.0, an ember accent <= 120 px); a pressure gauge
  r 0.08 at [-1.9, 1.35, 1.6] (ticks, a needle, no numbers); a flue pipe to the ceiling; a sand bucket.
- **The caged bulb** (warm practical): a bare 60 W bulb in a wire cage on a cord from the joists at [0.40, 2.10, 3.70], #ffc070, R 2.0;
  param `sway` (shot 16: +-6 deg at 1.3 Hz, decaying over 2 s; the pools swing with it).
- **Window well** on the left wall x -3.0, z 3.5..4.4, y 1.75..2.15: frosted glass behind three bars, a cold patch #8fa6d8 op 0.35 on
  the boiler side and the floor. Morning (33a): the same window goes pale #c8d4e0.
- **Stairs**: open wooden stairs x 1.9..2.8, 13 risers of 0.19 m, the bottom step nose at z 2.9, rising toward z 0 (top y 2.45),
  a 2x4 handrail on the open side, worn paint on the treads' middles. At the top: a plank door into the ground-floor corridor
  (param `topDoor` 0..1; 33a: open, warm daylight #ffd890 spills down the treads as a crisp shaft, motes in it).
- Out of love: a stack of five old EMPTY picture frames leaning against the right wall behind the stairs (x 2.95, z 3.4-4.0,
  gilt gone dull), a coiled hose on a nail, a calendar-less nail with a hanging rag.
- **Marks** (Q1, FABLE-CHECK v2, Sol's sheet): guard 1 (young) sits against the back wall at the LOW RETURN PIPE beside the red valve wheel:
  hips [0.35, 0, 4.55], legs toward -z, wrists cuffed round the pipe behind him at [0.35, 0.42, 4.84]. Guard 2 sits back to the bench's
  front-left leg: hips [1.25, 0, 4.10], legs along +x (side-on to every camera), wrists cuffed round the leg at [1.15, 0.38, 4.07]. The bulb hangs at [0.80, 2.10, 4.20] between them (the warm pool #b07a58 sits on the taped heads; shadow brick #3a3f66). The cuffs: chrome
  #c8ccd4, 3 chain links, a glint; prop `cuffs`, hero size 0.20 m across.
- **Light states**: `bulb` (on, the default in every basement shot; nobody turns it off), `bulb+torch` (30: the thieves' cold beam
  from the stairs), `morning` (33a: bulb still on, the top door open with warm daylight, the guard's warm torch).

## SET 4: THE COURTYARD (CY: shots 15, 22a)
The museum's signature: a four-storey Venetian palace courtyard turned inside out, under a glass roof.
Court x -7..7, z 0..20, floor y 0. Ground floor: a cloister arcade along x = +-6.2 and z = 1.2, marble columns (dia 0.3, carved
capitals) every 2.5 m, round arches springing at 3.2 m, crowns at 4.0. Upper floors: rose stucco walls (day #e0a898 -> moonlit
#9a8ab0, shadow #4a4470) with white marble trim (#ece6da -> moon #c8d4ee, shadow #5a6290). Second floor (y 4.8) and third floor
(y 9.4): carved stone balconies projecting 0.6 m (balustrade 0.9 h, small columns), behind them pairs of Venetian Gothic windows
(ogee arches with a trefoil top, 1.0 x 2.6 m, leaded glass), dark inside except where a torch passes. Fourth floor: small
square windows. Cornice at y 16.5. **Glass roof**: a pitched iron-and-glass skylight from the cornice to a ridge at y 19 (x 0),
panes 0.6 x 0.9 with thin iron mullions #2a3050 on panes #6a80b0 (low contrast: it sits in the caption zone).
- **Moon**: a disc r 120 px seen soft through the panes, upper right; 4 moonlight shafts (oldcel `shaft`, op 0.18) slanting down
  into the court; the roof grid cast as a pale lattice on the left upper wall and on the floor.
- **Floor**: pale stone paving; at the centre [0, 0, 10] a round Roman mosaic r 2.2 (rings of terracotta, cream and black tesserae,
  a wave ring, a rosette at the centre: NO face).
- **Plants**: two Kentia palms (2.5 m fronds) at [-2.8, 0, 12] and [3.0, 0, 7]; fern clumps (12-16 fronds) along the beds;
  white potted hydrangeas; ivy on the lower walls; orchids in pots on the plinths.
- **Statues** (props, carved marble, smooth features: brow and nose shadow only, drapery as 5-7 long curved ink lines): a draped
  standing figure on a 1.0 m plinth at [-1.6, 0, 3.8] (the foreground of 15), a large urn on a pedestal at [3.4, 0, 8], a draped
  figure in a niche over the **fountain** at the far wall [0, 0, 19.5] (a stone basin, two small dolphin spouts, a coin glinting in
  the basin).
- **The warm practical**: a Venetian iron lantern on a wall bracket in the cloister at [5.9, 3.0, 4.0], ON low (#ffcf7a, pool ~250 px
  on the arcade wall and floor).
- **Second-floor loggia walkway** (shot 22a): along the west side, floor y 4.8 at x -7.0..-5.2 (1.8 m wide), courtyard-side arched
  openings at x -5.2 (Gothic arches 1.1 w x 2.4 h every 1.6 m along z, the balustrade 0.9 h), inner wall x -7.0 with dark wood
  doors and a faded tapestry, beamed ceiling y 8.4. Moonlight comes through the arches and lies on the walkway floor as pale
  arch-shaped patches (`castOn`), so each arch opening is PALE behind anyone walking there.
- **Cones (15)**: thief A's torch at [-5.6, 6.4, 8.5] (inside a second-floor window, left), dir [0.75, -0.25, 0.60]; thief B at
  [5.4, 6.4, 13.0] (right), dir [-0.80, -0.20, -0.30]; len 7, cold col, both sweeping (A +-12 deg at 0.4 Hz, B +-10 deg, out of
  phase), so the cones cross in mid-air around [0, 5.0, 11] and their pools slide over the balcony fronts.

## SET 5: THE DUTCH ROOM (DR: shots 4, 17, 18, 20, 21, 33b, 36, 38)
Room x -4.0..4.0, z 0..9.0, floor y 0, ceiling 4.4: dark oak beams (0.25 wide every 0.9 m) with faded painted panels between them
(red, green, gold ornament, low contrast).
- **Walls**: damask, base #5e2a36, pomegranate motif #74404a, 0.5 m repeat, faded out beyond 2 m from the camera (A9); a dark
  carved oak dado #4a3020 to y 0.9; a gilt picture rail at y 3.6 with brass hooks and wires.
- **Floor**: marble squares 0.6 m, cream-grey veined #d8d0c2 and grey #a8a296, laid square, polished: faint reflections of frames (op 0.12).
- **Windows**: left wall x -4.0, two tall windows (z 2.0..3.2 and 5.4..6.6, y 0.9..3.4), leaded bullseye roundels; dark green velvet
  curtains #2e4a3a tied back. The moon through them lays roundel patterns on the floor (crisp, `castOn`, #b9cdf0 op 0.4).
- **Back wall z 9.0**: THE STORM's frame (gilt, painting 1.28 w x 1.60 h, border 0.16 -> outer 1.60 x 1.92), centre [-1.6, 2.15, 8.97]
  (frame bottom y 1.19, top 3.11). The **motion sensor** (same prop as the Blue Room) right of it at [-0.45, 2.85, 8.97]. The **brass
  plaque** (blank, bevelled, two screws, 0.14 x 0.07) at [-0.55, 1.35, 8.97]. A carved stone **fireplace** x 0.4..2.4 (mantel y 1.6,
  opening 1.2 x 1.1, brass fender, andirons) with a pair of Delft vases on the mantel. Two Venetian wall **sconces** (gilt, two candle
  bulbs each) at [-3.3, 2.4, 8.97] and [2.9, 2.4, 8.97]: the warm practical, ON at 25 %.
- **Right wall x 4.0**: Rembrandt's **Self-Portrait** (painting 0.73 x 0.89, border 0.20 -> outer 1.13 x 1.29), centre [3.98, 2.0, 6.2];
  the **etching** directly under it, centre [3.98, 1.2, 6.2] (frame 0.18 x 0.20, cream mat, image 0.05 x 0.045); the tall carved
  walnut **cabinet** x 3.45..4.0, z 7.2..8.6, h 1.9 (iron keyhole plates, a candle snuffer on top). Shot 21 leans the
  self-portrait on its front: bottom edge on the floor at [3.35, 0, 7.9], top against the cabinet at y 1.2, tilted back 13 deg.
- **Display easel**: a carved table 1.2 x 0.6, h 0.78 at [-3.0, 0, 4.3] between the windows, holding a double-sided wooden easel:
  **The Concert** (painting 0.65 x 0.73, border 0.12 -> outer 0.89 x 0.97, centre y 1.35) faces +x into the room; **Flinck's
  Landscape with an Obelisk** (0.71 x 0.55, border 0.12) faces the window on the back side.
- Two Italian high-back chairs, worn red velvet #8a2a30, at [-0.5, 0, 3.5] and [1.2, 0, 5.0]. Door: front wall z 0, arch x 1.5..2.7.
- **States**: `heist` (17-21): moon + sconces 25 % + the thieves' cold torches; the Storm's frame comes off the wall to the floor
  (17) and leaves a darker, unfaded damask rectangle + the bare hook and wire on the wall. `morning` (33b): daylight through the
  leaded windows (gold shafts, motes), the empty frames, the Storm frame face-down on the floor, shards, the self-portrait leaning,
  the Concert's frame empty on the easel. `today` (4, 36, 38): the Storm's EMPTY frame back on the wall with its cut edges (the
  museum hangs the empty frames), the Concert's empty frame on the easel, the plaque, the sensor, sconces 25 %, moon, and a guard's
  warm torch in 4 and 38. The **reward poster** easel (36 only): see props, at [-2.7, 0, 7.6], facing the room, left of the Storm frame.

## SET 6: THE SHORT GALLERY (SG: shot 23)
Narrow room x -1.2..1.2, z 0..12, h 3.6. Walls deep green damask #3e5a4e / shadow #233a36, oak dado; floor pale stone tiles
#c8c4b8 (so the brass screws read). Left wall: tall hinged wooden display leaves (like the pages of a book on a post) holding small
framed drawings (pale rectangles with sepia scribble). A clerestory moon. A dark velvet bench.
- **The flag frame** on the right wall x 1.2: carved dark-gilt frame, glazed, outer 0.90 w x 1.05 h, centre [1.18, 1.75, 6.0]
  (top y 2.28). It hangs on 8 brass mirror plates (2 per side), each with ONE big brass wood screw (head dia 0.014, shank 0.04).
  Inside: the silk flag (see art).
- **The eagle**: above the frame's top centre, a short gilt flagstaff stub 0.35 m (dia 0.025) rising from a bracket, crowned by the
  **bronze eagle finial**: gilt bronze, wings half raised, head turned, on a small ball and square plinth, 0.25 m tall, at
  [1.15, 2.42, 6.0] (GRIP POINT the eagle's body [1.15, 2.50, 6.0]). Param `snap` 0..1: the eagle tilts 15 deg, then breaks off the
  stub (a pale fresh-metal break face, 3 gilt flakes falling).
- Param `screws` 0..8 (how many are out), `hang` 0..1 (the frame swings crooked on its last plates, up to 7 deg).

## SET 7: THE BLUE ROOM (BR: shots 24, 25, 27)
Ground floor. Room x -2.5..2.5, z 0..5.5, h 3.4. Walls: blue fabric with a small repeat (moonlit #4a6aa8, shadow #26386a), a
gilt picture rail at y 2.9, white-painted doors and trim; herringbone oak parquet #8a6040 (night) with a worn Persian rug (deep
red + indigo) in the middle. A tall window on the left wall x -2.5, z 2.0..3.2, with blue curtains: the moon through it lays a
diagonal pale stripe across the back wall at y 1.6-2.1 (#b9cdf0 op 0.38), so the brightest band sits between the sensor and the
Manet (y 700-1150 in 24).
- **The Manet** on the back wall z 5.5: "Chez Tortoni" (painting 0.26 x 0.34) in a wide carved gilt frame with a deep cream linen mat:
  outer 0.56 x 0.66, centre [0.25, 1.40, 5.48], hung from a brass hook on a wire.
- **The motion sensor** (`sensorPIR`): a 1990 PIR box on the back wall upper left at [-0.55, 2.05, 5.48], tilted down 15 deg; a beige
  wedge 0.14 w x 0.10 h x 0.06 d (#d8cfb8), a white faceted Fresnel lens (6 facet lines), a red LED (dia 0.008) at the lens's lower
  right with a halo glow r 28 px (#ff2a1e op 0.55). States: `armed` = steady at 70 %; `blink` = 100 % + halo r 44 for 0.18 s, then
  off 0.12 s, back to steady. A hairline plaster crack runs from its screw to the picture rail.
- The warm practical: a small silk-shaded table lamp on the writing desk under the window at [-2.0, 0.78, 2.6], ON at 20 % (#ffcf7a,
  pool ~220 px on the desk and the curtain), the same in 24, 25 and 27.
- Dressing: a small writing desk with a glass inkwell and letters tied with a ribbon (blank paper) under the window; a vitrine of
  letters; a Venetian glass vase of dried hydrangeas; a blue silk chair; a door in the right wall x 2.5 at z 0.8..1.8.
- **Shot 25 state `gone`**: the Manet and its frame are gone (fact: the frame turns up on the chief's desk, 31). On the wall: an
  unfaded, more saturated blue rectangle exactly 0.56 x 0.66 where the frame hung (crisp edges, +12 % value, +15 % saturation),
  the brass hook, and the hanging wire's cut end curling down 6 cm. DEPARTURE: the story says "the frame hangs empty"; with the
  frame on the desk in 31, the bare wall is the true picture. If Jonny wants an empty frame on this wall, the art sheet's empty
  gilt frame drops in at the same spot and 31's line still works.

## SET 8: SECURITY OFFICE (SO: shot 31)
Room x -1.8..1.8, z 0..3.4, h 2.5, beige walls #b8ae98 (night), grey carpet tiles. Back wall: a steel rack x -1.6..-0.2: four
small CRT monitors (2 x 2, 0.30 boxes) showing grey views of empty rooms (walls `tvScreen` treatment, the closet feed rhythm),
below them two **VCRs** (1990 front-loaders, 0.43 x 0.09 x 0.30, silver-grey front #a8a8a8, a black tape flap, a dark display with a
small green glow bar: NO digits) on a shelf at y 0.95. **Desk** x -0.2..1.6, z 2.6..3.3, h 0.74, veneer #8a6a48, a green blotter;
on it: **THE MANET'S EMPTY FRAME lying flat** at [0.70, 0.745, 2.95] (the same gilt frame and cream mat as the Blue Room, empty, the
green blotter showing through the mat window), a beige desk phone, a Rolodex, a pen cup, a framed family photo (soft blobs), a stack
of manila folders, a white mug with a blue stripe, a half-eaten donut on wax paper, the green-shaded brass `deskLamp` ON low at
[1.4, 0.74, 3.15] (the warm practical). A **dot-matrix printer** (beige, a moving print head, a tractor feed) on a side cart at
[-1.5, 0.7, 1.6], its fan-fold paper flowing to a heap on the floor. setagaya `swivel3` at [0.7, 0, 2.2], pushed back, turned 40 deg.
Wall: a cork board with blank sheets, a wall calendar picture (a sailboat on a blue sea, a grid of blank day squares), a key box.
- Props: `vhs` (a black cassette 0.187 x 0.025 x 0.103, the two reels seen through the window, a blank white label with a faint coffee
  ring), param `eject` 0..1 on the VCR (the flap opens, the tape slides out 0.06 m).

## SET 9: GRAVES (GV: shot 35)
A New England cemetery at night in rain. Wet grass slope #2e4a40, two granite headstones with rounded tablet tops, blank faces
(polished, a carved border line, moss in the carving): stone L 0.62 w x 0.92 h x 0.15 d at [-0.55, 0, 3.0], stone R 0.58 x 0.80 x 0.15 at
[0.65, 0, 3.3]; wet stone #6a7488 with a 4 px cold rim #cfe4ff on the tops (backlit by a far cemetery lamp at [2.5, 3.5, 14]). A red
glass vigil candle at stone L's foot (the warm source, glow r 120 px #ff7a3a), wet maple leaves, a puddle in front reflecting the
stones and the candle (ripple slices). Rain: 120 diagonal streaks (3-4 px, #b8c8e0 op 0.35, 8 deg slant), splash rings in the puddle.
Background: a wrought-iron fence, bare trees, mist band.
- **The dissolve**: two shadow figures in caps (Fable's cards as flat dark silhouettes, #1a2236 with a cold rim) stand exactly at the
  stones' spots, feet at the stones' bases: taller at [-0.55, 0, 3.05], shorter at [0.65, 0, 3.35]. Their cap crowns line up with
  the stones' rounded tops as the camera tilts down (match cut inside one push).

## SET 10: ISABELLA'S PORTRAIT (IS: shot 37)
The Gothic Room: dark carved wood panelling #3a2a2a (candle-lit #8a5a3a), a stone floor. The portrait: canvas 0.81 w x 1.90 h
(Fable paints the figure + her gold brocade background on this canvas), a heavy gilt frame border 0.14 (outer 1.09 x 2.18), bottom
at y 0.9, centre [0, 1.99, 4.0] on wall z 4.0. Her face centre (Fable's mark) at [0, 2.56, 3.99]. Below: a carved oak chest
1.4 x 0.55 x 0.65 (iron hinges) with a small vase of violets. **The light**: a Venetian iron torchere 1.9 m tall at [-0.95, 0, 3.6],
a thick beeswax candle with its flame at [-0.95, 2.30, 3.6] (flame 0.05, flicker 0.92-1.0 seeded, wax drips frozen mid-run): the pool
falls across her eyes from the left (radial, 4 stops, r ~260 px at her face), the rest of the canvas in deep blue shadow.

## SET 11: PLAIN DARK (PL: shot 35b)
No room. A backdrop graded #1e2638 (left) -> #2e3a54 (right, behind the lit side), a soft warm key from the right (#ffcf7a on his
face), a cold rim from the left (#8fa6d8, 3 px), a faint vignette, the finish's grain. Nothing else in frame.

## THE ART (one sheet, each piece at hero size; painted look = flat shapes, NO ink outlines inside a painting, crisp edges, 2-3 tones per shape)
- **Gilt frame kit `giltFrame(w, h, border, o)`**: outer bevel #6a4a1a, a carved ridge #c89a3a with leaf bumps every 6 cm (#e0b84a lit,
  #8a6420 shadow), bigger leaf clusters at the corners and the middles of the long sides, a bright inner sight edge #e8c868; under a
  torch: 4-point glints on the ridge (each <= 24 px, A9); under the moon: a cool sheen #b8c4e0 on the top edge. Back side (17): raw
  wood #6a4a2a, hanging wire, brass hooks.
- **Cut edges `cutEdges(w, h, o)`** (4, 33b, 36, 38): along each inner edge a canvas strip 1-3 cm wide (hash-varied), the cut line
  jagged (3-8 mm, steps 1.5-3 cm), raw linen #c8b48a, a sliver of the painting's own edge colour (the Storm: dark green #3a4a3a and
  ochre #8a6a3a) on the front side, 8-14 loose threads (1.5-2 px, 1-3 cm) hanging, tack heads every 6 cm, the dark stretcher bars
  #3a2a1e with a cross brace, and the damask wall seen through. Param `stir` 0..1: the strips rotate +-2-4 deg about their tacked
  edge at 0.8 Hz, the threads swing twice as far.
- **Shards `shards(n, seed, area)`**: 40-60 triangles and quads 2-12 cm, a see-through tint #cfe0e8 op 0.25, 2 px bright edges
  #f4fbff, one in five with a glint (smaller than its shard), a few powder dots; on the marble round the face-down frame.
- **The Storm on the Sea of Galilee** (1.28 x 1.60, upright): a bright gap of sky upper left #f0dca0 with a torn cloud edge #8a7a50;
  heavy storm cloud right and top #2a2820 / #3a3a2e; a HUGE wave rising from lower left to mid right, body #3a4a3a, face #5a6e52,
  a foam crest #e8e4cc with 6-8 tongues; THE BOAT on the crest at (0.45 w, 0.55 h), hull dark brown #3a2414 tipped up 25 deg, hull
  length 0.28 w, a mast leaning left with a torn pale sail #c8b88a and one rigging line; 6-8 tiny dark figure blobs on deck; dark
  rocks bottom right; a warm ochre glaze over all. Read sentence: "a tiny boat on a giant wave". Fine craquelure lines (op 0.15).
- **The Concert** (0.65 x 0.73): a back wall #9a8a6a with two framed pictures (a pale landscape strip left, a dark block right);
  a harpsichord centre-left with its lid open (a green landscape inside the lid); a girl seated at it in a pale yellow satin bodice
  #e8d8a0, back 3/4; a man in the middle, back to us, olive-brown jacket; a standing woman on the right singing, pale jacket, holding
  a sheet; THE black-and-white checker floor in perspective #e8e4d8 / #2a2a2a (the key read); a red-blue oriental rug over a table
  in the left foreground; a viola da gamba on the floor. Faces = soft skin ovals with one shade, no features. Light from upper left.
- **Rembrandt Self-Portrait 1629** (0.73 x 0.89): olive-brown ground #3a2e1e with a warm glow behind the head on the right; a young
  man's bust turned 3/4 left; a dark velvet beret #2a2018 with a curling white plume #e8e0c8; curly red-brown hair; the face lit from
  the left #e0b080 with a shadowed right side; the eyes two soft dark shadows; a small moustache; a gold chain across the chest
  #d8a840 with 4 glints; a dark coat. (Fable may overpaint the face if it does not read; frame and placement stay.)
- **The etching** (a stamp-sized self-portrait, 0.05 x 0.045): sepia-black hatching on cream: an oval face under a soft cap,
  wide eyes, a cross-hatched shadow side, in clusters of strokes that do NOT form rows (B12); cream mat, black ebonised frame
  with a thin gold slip. At hero size (21b) it is 450 px tall.
- **Flinck, Landscape with an Obelisk** (0.71 x 0.55, wide): a golden dusk sky top left fading to grey clouds; dark trees left; a tall
  pale obelisk on a rock right of centre catching the last light; a stone bridge across a river; a tiny rider (a dot); the sky in the river.
- **Manet, Chez Tortoni** (0.26 x 0.34): a pale grey-green window light behind #d8dcc8; a man seated at a cafe table, facing right,
  black coat #1e1e22 and a TALL BLACK TOP HAT (the read), a cream profile, a moustache; a white marble table top #ece8e0 with a glass of
  amber beer; a dark doorway on the right edge. 6-8 shapes total.
- **The Napoleonic flag** (silk, 0.65 x 0.75 in its frame): a faded tricolour in vertical bands, faded blue #5a6a90 / cream #e6d8b8 /
  faded red #a8584a; a gold embroidered laurel wreath in the middle (no letters, no numbers), four small gold stars in the corners, a
  gold fringe on the free edge, fraying, two small tears and one darned patch.
- **The reward poster** (36): a board 0.6 x 0.85 on a wooden easel: cream paper, a plain red band at the top (0.08 high, no text), THE
  STORM (the same picture, 0.45 x 0.50) as the big middle, under it one round gold seal with ribbon tails (no letters), white space.
  Read: "a poster of the stolen painting". No rows of marks anywhere on it.
- **Isabella's portrait**: Fable's canvas; GH supplies the frame, wall, chest and candle only.

## PROPS SHEET (each once at full-frame size, with the hand pose that uses it)
CCTV monitor with the feed + the buzzer panel (thumb on the button); the bell light on and off; the red alarm button (fingers 3 cm
away); logbook; mug; walkie-talkie; phone; gooseneck lamp; paper shamrock; handcuffs (open + closed on a wrist bar); grey duct tape
(a roll in a glove, a torn strip with fibres; tape #9a9a98, woven texture, silver sheen); the 1990 wallet open (two leather halves,
stitching, an ID card with a photo blob of the young guard, a blue header band, two soft grey bars, a folded dollar's green corner, a
red ticket stub; a glove's thumb on the card); maglite on and off + a beam on a wall; the folding knife (lockback, blade 0.09 with
a pale honed bevel 12 px and one glint, a dark wood handle, in a glove); the empty gilt frame with cut edges; shards; the canvas
roll; the screwdriver on a brass screw (big); the eagle finial (whole, then snapped); the PIR sensor (steady and blinking); the VCR
with the tape half out; the VHS tape; the printer + the fan-fold sensor log; the hatchback (side and rear, tail lights on); the
Boston lamp post; the headstones; the torchere with the candle; the reward poster.

**The sensor log (`sensorLog(t, o)`, shot 26)**: 9.5-inch tractor-feed paper (white #f0ece0 with pale green bands #cfe0c8 every
12.7 mm, sprocket holes r 2 mm every 12.7 mm on both edges, a perforation line), scrolling UP out of the beige printer's
platen while the print head runs left-right. Printed: ONE inked trace running down the paper's length (7 px, #2a2a32), flat for a
long stretch = "quiet", then two small sharp blips 1.2 cm apart, each with a printed **pair of footprints** pictogram (two shoe
soles, 60 px) beside it: "someone walked here". No word, no digits. Only if Jonny asks: the word PATROL in dot-matrix capitals
beside the blips, nothing else.

## SHOTS (v2 timeline; every framing <= 2.5 s; C, T in metres; f3 px; sizes measured on the still go next to each one)

**1** (0.0-2.3) LB `night`. FRAME 0. C [-0.60, 1.17, 4.74] -> [-0.58, 1.15, 4.68], T [-0.45, 0.89, 4.06], f3 1500 -> 1580.
Screen 636 px wide (59 %, Fable's 55 % ask), monitor body ~640 px tall (33 %), screen centre y ~800 (42 %, the brightest). Panel
below the screen at y ~1280: bell dome 132 px, buzzer button 105 px. Upper third = the ledge's lamp-lit edge + the far lobby with
the door's blue glass at y 260-420, blurred 2 px, low contrast. Light: bell pulse on 0.00-0.25, 0.50-0.75, 1.00-1.25 s; the gooseneck
pool in the lower right (logbook corner + mug, warm); the screen glow on the panel. Action: the guard's right hand (Fable) enters
from the lower right, thumb 3 cm over the button top [-0.37, 0.85, 4.30], presses 0.40-0.52 s, holds to 0.75, lifts; on the screen
the cops step forward at 1.2 s and leave the bottom of the screen by 2.0 s. Weird thing: the crooked moustache on screen. Three
loves: the paper shamrock on the monitor, the chip in the bell dome, the coffee ring on the logbook.

**2** (2.3-3.4) LB `open`. C [0.55, 0.32, 3.10] -> [0.50, 0.30, 2.80], T [-0.05, 1.35, 0.0], f3 1000 (pitch up 18 deg). Door
opening 682 px tall, centred y ~800; the leaf swings 15 -> 80 deg over 0.0-0.6 s. Taller cop [-0.05, 0, -0.40] -> [0.05, 0, 0.60]
(752 px at the end), shorter [0.35, 0, -0.90] -> [0.40, 0, 0.20]. Their shadows lie in the floor patch from the far lamp and run to the
lens. Wet boot prints appear under each step. Brightest: the door rectangle with the street (wet road, lamp glow, mist).

**3a** (3.4-4.8) LB `open` -> `night`. C [0.55, 1.30, 0.95], T [0.20, 1.05, 0.05], f3 1500. The taller cop's gloved hand (158 px) on
the pull handle grip point swings the door 80 -> 0 deg over 0.2-1.0 s; the floor patch narrows to the gap and is gone at 1.0 s; the
lock click at 1.0 (his thumb turns the deadbolt, the brass turn rotates 90 deg). The wired glass shows the lamp and the wet street.
**3b** (4.8-6.6) LB `night`. C [0.62, 1.70, 0.10] -> [0.20, 1.62, 2.90], T [-0.20, 1.55, 4.85], f3 1300 -> 1800. Past the taller cop's
right shoulder (he stands at [0.35, 0, 0.50] facing +z; his dark shoulder fills the left third at the start and slides out) onto the
guard standing behind the console at [-0.25, 0, 4.85], hands on the ledge: face 221 px at the end, eyes y ~860.

**4** (6.6-9.4) DR `today`, FLASH-FORWARD. C [-1.60, 1.75, 5.60] -> [-1.45, 1.95, 7.30], T [-1.60, 2.15, 9.0] -> [-1.20, 2.40, 9.0],
f3 1200 -> 1500. Start: the whole empty Storm frame 677 px tall (35 %) centred y ~900; end: the frame's upper right corner and
ragged edges filling the middle (a new framing by 8.0 s). A warm torch pool (a guard's, off screen left) sweeps x 200 -> 900
over 0.3-1.6 s and settles on the upper right edge; `stir` 0.6 from 0.2 s. Brightest = the pool, y 650-1050.

**5** (9.4-10.9) LB `night`. Over the seated guard's left shoulder: C [0.25, 1.55, 5.20] -> [0.22, 1.56, 5.05], T [-0.35, 1.45, 3.35],
f3 1500. The shorter cop leans on the ledge, forearms on it (contacts [-0.45, 1.08, 3.62] and [-0.10, 1.08, 3.62]), body at
[-0.30, 0, 3.10]; face under the cap 190 px, eyes y ~880. Foreground: the guard's head and shoulder (dark, lower left); the work
surface with the lamp, logbook, mug and radio along the bottom. The monitor glow on the cop's gloves.

**6** (10.9-12.9) LB `night`, under the desk. C [0.35, 0.50, 4.95] -> [0.32, 0.51, 4.85], T [0.02, 0.69, 4.42], f3 1500. Button
box 185 px, red cap 115 px, frame centre-left, y ~900; the guard's right hand on his knee at [0.05, 0.64, 4.55] (hand ~250 px),
fingertips 3-4 cm from the cap, twitch +1 cm at 1.2 s. Behind: the warm floor pool past his shins; the conduit, dust bunny and gum
under the lip.
**7** (12.9-15.3) same set-up, pulled back: C [0.32, 0.51, 4.85] -> [0.50, 0.46, 5.15], f3 1500 -> 1250. The hand slides off the knee
and away 0.3-0.9 s; the chair rolls back (z 4.95 -> 5.25) and his legs step out to the right and round the console end (x 1.3).
The button stays centre left and still: the held subject.

**8** (15.3-16.8) LB `night`, right wall. C [1.65, 1.35, 1.60], T [2.45, 1.50, 2.30] -> [2.30, 1.02, 2.30], f3 1200 -> 1500. Guard 1
at [2.32, 0, 2.30] facing +x, cheek on the wall at [2.58, 1.62, 2.30] (0-0.6 s, a little dust puff off the block); the cuffs close on his
wrists behind his back at [2.15, 1.00, 2.30] (0.6-1.2 s), cuffs ~300 px across with a glint. The shorter cop's gloves on the cuffs.

**9** (16.8-19.0) LB + CR. C [1.00, 1.50, 4.60] fixed, T [6.0, 1.15, 4.60] -> [2.50, 1.35, 2.80] (a 60 deg pan right), f3 1100. Guard 2
walks down the corridor from [5.2, 0, 4.55] to the mouth [3.1, 0, 4.60] (0-1.4 s) with his warm torch pointing at the floor ahead
(glare into the lens as it swings past); the taller cop steps out from the lobby side at [2.0, 0, 3.9], takes his arm and turns him
to the right wall at [2.32, 0, 3.25] beside guard 1 (1.4-2.2 s).

**10** (19.0-20.6) LB `night`. Camera between the wall and the two guards' heads, above them: C [2.50, 2.05, 2.78], T [1.85, 1.55, 2.80],
f3 1100 -> 1250. The shorter cop at [1.65, 0, 2.80] leans in, face to [2.05, 1.55, 2.80]: face ~390 px, eyes y ~900, cap shadow over
the eyes. The two guards' heads cut by the lower left and lower right corners (the cut is the idea). Behind him: the lobby, the
desk lamp warm on the left, the door's blue glass on the right.

**11** (20.6-22.4) POV close-up `tapePOV(t, o)` over an LB `night` background: guard 1's eye level C [2.25, 1.66, 2.35], T [0.2, 1.45, 3.0],
f3 1000: the shorter cop's capped face close, the tape roll in his glove (roll 430 px). Three screen-space tape bands (each ~300 px
wide, woven texture, silver sheen, frayed torn ends) wrap across at -6, +4, -2 deg: band 1 top-middle 0.2-0.5 s, band 2 lower 0.7-1.0,
band 3 middle 1.2-1.5; light leaks along their edges; after band 3 a thin light sliver stays at the top edge to the cut (the one
intended dark frame, after 8 s).

**12** (22.4-25.0) BS `bulb`. C [0.45, 1.45, 2.40] -> [0.40, 1.40, 2.60], T [0.40, 0.75, 4.60], f3 1250 -> 1320. Guard 2 left at the pipe,
guard 1 right at the bench leg, heads 130 -> 151 px with the tape bands bright across the eyes; the overhead main pipe calm across the
upper third; the drip falls into the can left of guard 2 every 0.9 s; the boiler's ember glow spills on the left edge.

**13** (25.0-27.0) insert `walletClose(t, o)`: top-down 70 deg on the concrete floor in a cold torch pool (r 300 px). The wallet fills
~700 px across; a glove (Fable's simple hand, villisca `glove`) flips it open 0.2-0.6 s and its thumb slides the ID card out 1 cm at
1.0-1.4 s; push 1.0 -> 1.12. The photo blob on the ID is the young guard's (Fable's tiny face card).

**14** (27.0-29.5) BS `bulb`. C [1.15, 0.98, 3.65] -> [1.15, 0.97, 3.80], T [1.15, 0.92, 4.30], f3 1400 -> 1550. Guard 1's taped face
~400 px wide (37 %), eyes-line (the tape) at y ~900; two sweat drops (18 px, #fff6e0 highlights with trails) run out from under the tape
at 0.4 s and 1.4 s. Behind: the pegboard, the vise. The bulb from above-front, the window's cold rim from the left.

**15** (29.5-32.4) CY. 15a (29.5-31.0): C [1.2, 1.2, 0.8] -> [1.0, 2.0, 1.4], T [-0.6, 6.0, 12.0] -> [-0.4, 6.8, 12.0], f3 800 (boom up past
the draped statue in the lower left foreground). 15b (31.0-32.4): T -> [-0.2, 7.4, 12.5], f3 800 -> 1150: the two crossing cones fill the
middle third (y 650-1100). Glass roof and moon in the top 25 %, low contrast; ferns and a palm frond lower right; the lantern's warm
pool on the cloister at the right edge.

**16** (32.4-34.4) BS `bulb`. C [1.55, 0.60, 3.55], T [1.20, 1.55, 4.30] -> [1.15, 1.85, 4.30], f3 1100. Guard 1's taped head jerks up at
0.15 s; dust sifts down in 3 streams from the board gaps above the bench (`dustFall`, warm motes in the bulb light, 40 px puffs); the
bulb swings (`sway`) and the pools swing with it.

**17a** (34.4-36.2) DR `heist`. C [-1.00, 0.38, 6.20] -> [-1.15, 0.45, 6.60], T [-1.50, 0.0, 7.60], f3 1000. The Storm's frame face-down
on the marble at [-1.55, 0.06, 7.60] (its back: raw linen inside dark stretcher bars), shards all round with 8 twinkling glints; a cold
torch pool on the frame's back; behind, on the wall, the bare hook, the wire and the darker unfaded patch.
**17b** (36.2-37.6) insert: C [-1.30, 0.75, 7.20], T [-1.30, 0.06, 7.45], f3 1500. The knife (~430 px) in a glove (~214 px) runs along
the inner stretcher edge; the slit opens and frays, the cut advances 0.4 m in 1.0 s.

**18** (37.6-41.4) intercut, hard cuts on each crash. 18a (37.6-38.6) DR: C [-0.60, 1.20, 6.00], T [-1.50, 0.75, 7.40], f3 1100: two
gloves lift the canvas by its top corners; it bends like a sheet (5 vertical bend bands, the image warped across them), cold pool on it,
canvas ~900 px. 18b (38.6-39.2) BS: guard 1's taped head flinches, C [1.55, 0.95, 3.75], T [1.15, 0.95, 4.30], f3 1400. 18c (39.2-40.0) DR:
closer, C [-0.90, 1.10, 6.60], T [-1.45, 0.90, 7.50], f3 1200, the canvas peeled higher. 18d (40.0-40.7) BS: guard 2 twists, the pipe's
hanger jumps 4 px, a rust flake drops; C [-0.75, 0.50, 3.90], T [-0.30, 0.45, 4.75], f3 1300. 18e (40.7-41.4) DR: the painting held up in
the torch, crop on boat + wave: C [-1.10, 1.05, 6.40], T [-1.45, 1.15, 7.50], f3 1100, boat ~250 px.

**20** (41.4-43.3) DR `heist`. C [-1.20, 1.45, 3.40], T [-2.55, 1.35, 4.30] -> [-2.55, 1.60, 4.30], f3 1300 -> 1450. Gloves lift The Concert's
stretcher up out of its frame on the easel (painting ~590 px) into a steady cold pool from the right; at 1.2 s a second glove reaches
round the easel's edge to the Flinck frame behind. The window's moon rims the edges.

**21a** (43.3-45.4) DR `heist`. C [1.40, 1.50, 4.60], T [3.90, 1.55, 6.90] -> [3.60, 0.90, 7.80], f3 1100. The two thieves carry the
self-portrait from its hook to lean on the cabinet (marks above); the etching stays visible under the hook (~80 px), a small pale tease.
**21b** (45.4-47.4) insert: C [3.25, 1.25, 5.85], T [3.98, 1.20, 6.20], f3 1500 -> 1800. The etching frame 375 -> 450 px; a glove (~190 px,
bigger than the picture: the size joke) lifts it off its nail; the giant self-portrait leaning in the soft top right of the frame.

**22a** (47.4-49.2) CY loggia. C [-6.10, 6.15, 4.20], T [-6.00, 6.05, 12.0], f3 1100 -> 1250. The two thieves walk toward camera from
z 10.5 to 8.0, unhurried: the taller one on the arch side at x -5.75, the shorter one at x -6.45. Taller ~690 -> 780 px tall. At 0.6-1.3 s
the taller raises his left forearm and looks at his watch: the forearm sits in front of a PALE moonlit arch opening (pale #c8d4ee behind
it), a 30 px glint on the watch. Their torches point down: cold pools at their feet. Moon arch patches on the walkway floor.
**22b** (49.2-50.6) LB `empty`. C [-0.60, 1.20, 4.90] -> [-0.62, 1.15, 4.75], T [-0.75, 0.82, 4.10], f3 1300. The silent phone (centre,
~300 px), the dark bell dome beside the monitor's empty rain-spotted feed, the chair turned away, the lamp still on, the mug cold (no steam).

**23a** (50.6-52.6) SG. C [0.85, 1.20, 5.65], T [1.18, 1.25, 5.55] -> [1.10, 0.20, 5.80], f3 1500. Close on a lower mirror plate: the
screwdriver turns, the brass screw backs out (shank ~170 px, head ~60 px at d 0.35) and drops; the camera tilts down after it to the pale
floor where two screws already lie (each with a glint), it bounces twice and rolls in an arc.
**23b** (52.6-54.6) SG. C [0.10, 2.15, 5.30], T [1.15, 2.30, 6.0], f3 1400. The frame hangs crooked (`hang` 1); a glove closes round the
eagle (~280 px) and snaps it off the stub (`snap` 0 -> 1 at 0.7-1.0 s): a pale break face, 3 gilt flakes falling.

**24** (54.6-56.6) BR night. C [0.10, 1.62, 3.55] -> [0.10, 1.64, 3.75], T [-0.05, 1.68, 5.50], f3 1500. The Manet frame ~520 px tall,
centre y ~1150; the sensor ~108 px wide at y ~640 (just below the caption band), its LED `armed`; the moon stripe between them.
**25** (56.6-59.0) BR `gone`. Continue: C -> [0.10, 1.66, 3.95], T -> [-0.25, 1.85, 5.50], f3 1500 -> 1650: the ghost rectangle, the
hook and the cut wire where the Manet was; the drift ends nearer the steady LED. It never blinks.

**26** (59.0-62.0) `sensorLog`. 26a (59.0-60.6): the printer head chatters, the paper scrolls up 40 px/s, the flat trace; the frame shows
the platen top and ~0.2 m of paper. 26b (60.6-62.0): push 1.0 -> 1.6 onto the two blips and their footprint marks, y ~900.

**27a** (62.0-64.0) BR `memory` (flashback). C [-2.00, 1.50, 0.50], T [0.50, 1.30, 4.60] -> [-0.20, 1.30, 4.60], f3 950. The guard enters
by the right-wall door [2.3, 0, 1.3] -> [0.9, 0, 2.6] -> [0.2, 0, 3.6] (~510 px), his warm torch sweeping the rug and the wall; the
Manet on the wall; the sensor LED blinks as he comes in (0.4 s).
**27b** (64.0-65.6) BR `memory`. C [-0.90, 1.60, 2.40], T [0.25, 1.50, 5.0], f3 1300. His face in 3/4 (~210 px) turns to the Manet
(~260 px); his torch lifts onto it for 0.4 s and drops; the LED blinks again at 1.2 s as he turns to go (blink 2 = the second blip).

**28a** (65.6-67.4) LB `memory`. C [0.90, 1.60, 2.60], T [-0.10, 1.30, -3.0], f3 1100. From behind him: the guard at [0.0, 0, 0.45]
opens the green door 0 -> 70 deg, the dark wet street, the lamp, the mist, empty.
**28b** (67.4-68.6) EX `memory`. Reverse from outside: C [0.50, 1.55, -1.90], T [0.0, 1.62, 0.20], f3 1800. His face in the door gap
(~216 px), the cold lamp on one cheek, the warm lobby behind him; he looks out, left, then shuts the door (the gap closes, the warm light
goes with it).

**29** (68.6-70.8) BS `bulb`, calm before the storm. C [1.30, 0.95, 3.50] -> [1.25, 0.93, 3.75], T [1.10, 0.90, 4.30], f3 1200 -> 1400.
A slow push on guard 1's taped face; guard 2 soft in the background left with the drip; only the drip moves, the bulb hangs still.

**30** (70.8-73.2) BS `bulb+torch`. C [1.45, 0.75, 4.75], T [2.20, 1.40, 1.50] -> [1.60, 1.55, 3.30], f3 1000 -> 1150. Low behind guard 1's
taped head (lower left foreground): a cold beam comes down the stairs from the top [2.35, 2.40, 0.2] (0-0.6 s), boots take the last steps
(B5), then the two thieves loom and lean over (their upper bodies ~970 px), torch glare across the lens, faces under the caps.

**31a** (73.2-75.2) SO. C [-0.95, 1.05, 2.50], T [-0.95, 0.95, 3.35], f3 1500. The VCR ~760 px wide; a glove presses eject, the flap
opens, the tape slides out (~330 px) and is pulled away. The monitors' cold glow above.
**31b** (75.2-76.4) SO. C [-1.20, 1.10, 1.00], T [-1.50, 0.85, 1.60], f3 1400. The glove tears the fan-fold printout along its perforation.
**31c** (76.4-78.0) SO. C [0.70, 1.85, 2.20] -> [0.70, 1.70, 2.45], T [0.70, 0.75, 2.95], f3 1300. High angle on the desk: the Manet's EMPTY
frame lying on the blotter (~635 px), a cold torch pool passes over it and the gilt flares; the green lamp warm at the upper right.

**32a** (78.0-79.0) EX `street`. C [1.40, 1.15, -5.40], T [-0.90, 1.05, -2.20], f3 1200. The two thieves load the canvas rolls into the
open hatch (figures ~660 px, dark against the lit wet road and the door's bulb, cold rim); pale rolls readable.
**32b** (79.0-80.0) EX `street`. C [1.00, 0.30, -4.00], T [-8.0, 0.45, -4.20], f3 1100. Low on the wet asphalt: the hatchback pulls away
(`go` 0 -> 1), tail lights shrink, their red streaks on the road, the exhaust puff.

**33a** (80.0-82.0) BS `morning`. C [0.20, 0.90, 4.30], T [2.30, 1.60, 1.00] -> [0.80, 0.70, 3.80], f3 1000. From beside guard 2: the top
door is open and warm daylight falls down the stairs; the next guard's boots come down into it with a WARM torch (Fable: his uniform
lit gold); the beam swings down and finds the taped guards (the camera tilts with it).
**33b** (82.0-83.6) DR `morning`, after a 0.2 s whip-pan blur (horizontal smear, no frame of black): C [0.50, 1.60, 4.00] -> [0.30, 1.60, 4.40],
T [-1.60, 2.00, 9.0], f3 1000. Gold shafts through the leaded windows, the bare wall where the Storm hung, the frame face-down with shards,
the self-portrait leaning, the empty frame on the easel at the left. Mean 45-55 %.

**35** (83.6-87.0) GV `rain`. One push, no cut: C [0.10, 1.50, -1.80] -> [0.05, 1.05, 1.20], T [0.05, 1.10, 3.20] -> [0.05, 0.55, 3.20],
f3 1100 -> 1300. The two silhouettes (~410 px) fade 100 -> 0 % over 0.6-2.4 s while the stones fade up in their place; end: stone L
~600 px, the red candle glow, rain, the puddle.

**35b** (87.0-89.0) PL. Fable's older guard, medium close: C [0, 1.62, 3.9] -> [0, 1.62, 4.1], T [0, 1.60, 5.4], f3 1500; face >= 30 % width,
eyes at y >= 780; he shakes his head slowly (Fable).

**36** (89.0-93.4) DR `today`. 36a (89.0-91.2): C [-0.60, 1.50, 4.40] -> [-0.80, 1.52, 4.90], T [-2.00, 1.70, 8.60], f3 1000: the empty
Storm frame with its cut edges, the poster easel in front-left of it, the Concert's empty frame on the easel at the left edge, moon
roundels on the floor. 36b (91.2-93.4): C -> [-1.00, 1.55, 5.40], T -> [-2.30, 1.50, 7.80], f3 1000 -> 1250: the poster ~440 px with the
storm picture on it, the empty frame ~615 px right behind it (the painting next to the hole it left). Light: moon + the sconces only.

**37** (93.4-96.4) IS `candle`. 37a (93.4-94.9): C [0.20, 1.90, 1.20] -> [0.15, 2.10, 2.00], T [0, 2.20, 4.0], f3 1100: the upper half of the
portrait and the candle. 37b (94.9-96.4): C -> [0.10, 2.40, 2.80], T -> [0, 2.52, 4.0], f3 1400 -> 1800: her eyes in the candle pool, face
~330 px wide; the flame leans once (a draft) at 0.8 s.

**38** (96.4-99.4) DR `today`. C [-1.25, 1.80, 5.00] -> [-1.35, 2.20, 6.60], T [-1.25, 2.30, 9.0] -> [-1.20, 2.45, 9.0], f3 1100 -> 1350.
A slow push into the empty Storm frame (the same frame as 4, same `stir`); a warm torch passes over it once (0.6-1.6 s); the sensor on
the wall to its right (end: x ~960, y ~735, 118 px from the right edge) blinks ONCE at 1.8 s; cut to black at the end. The red blink
loops into shot 1's red bell light.

## Three details out of love (per sheet)
Lobby: the paper shamrock on the monitor; the postcard of The Concert pinned on the guard's cork board; the clock at 1:24.
Basement: the stack of old empty frames behind the stairs; the drip into the rusty coffee can; the empty tool outline on the pegboard.
Courtyard: the coin glinting in the fountain basin; the roof grid laid on the wall as a pale lattice; the cloister lantern's iron scrollwork.
Dutch Room: the moon's bullseye roundels on the marble; the Delft vases on the mantel; the hanging wire left curling on its hook.
Short Gallery: the flag's darned patch; the screw rolling in an arc; the eagle's fresh pale break.
Blue Room: the unfaded rectangle where the Manet hung; the letters tied with ribbon; the hairline crack from the sensor's screw.
Office: the half-eaten donut on wax paper; the sailboat calendar picture; the coffee ring on the blank tape label.
Street: the green party hat in the gutter; the parking meter's red flag; the door's verdigris hood.
Graves: the red vigil candle; moss in the carved border; leaves stuck to the wet stone.
Isabella: wax drips frozen mid-run; the violets on the chest; the torchere's iron scrolls.

## Sheets the builder renders (scene file `tools/svg2d/scenes/heist-sets-sheet.mjs`)
To /mnt/project-files/videos/old-cartoon/crime-heist/design/: `sets-v1.jpg` (every set in every light state, people as grey
blockers on their marks), `frame0-v1.jpg` (shot 1 full size, with Fable's hand and feed), `frame0-strip-v1.jpg` (0-2.5 s at
12 fps), `held-v1.jpg` (shot 25 full size, and shot 38 at 1.8 s), `art-v1.jpg` (the art sheet), `props-v1.jpg`, `phone-v1.jpg`
(every shot still at 360x640, with the measured subject size and mean luminance / near-black printed BELOW each cell, outside the
picture), and the black-blocker pass (A0 step 4) for 1, 2, 10, 15, 22a, 23a, 26b, 32a.

## Phone risks (check these first on the phone sheet)
1. **1**: the crooked moustache on a 636 px screen is ~25 px wide: Fable's cops on the feed must be big (caps >= 110 px) and the crook exaggerated.
2. **23a**: brass screws are tiny by nature: they only read at d 0.35 with glints; if not, the screws get bigger (a stage-prop size, 6 cm).
3. **26**: a trace and two blips can read as a heart monitor: the footprint marks carry it; if they do not read, Jonny's fallback word.
4. **12 / 33a**: two seated, taped guards in one frame: heads only 130-150 px; the bright tape band is what reads.
5. **25**: the bare wall must say "the painting is gone": the ghost patch needs real contrast (+12 % value) and the hook + cut wire.
6. **21b**: "stamp-size" reads only through the glove next to it, so keep both in frame.
7. **15**: a big courtyard wide can turn to mush: the cones and the moonlit arches are the read; flatten everything else.
