# Lake Bodom: set plates, traced and moved in 2.5D (plan, 3 Dec 2026, phase helper for the director)

WHY: Jonny 3 Dec 18:48 Berlin: images near Sol's quality, never "imported" next to the rest, never still frames.
Route (director): every shot = a Sol-painted EMPTY set plate -> vtracer -> vector SVG split into depth layers ->
2.5D parallax per shot; HK code people (`crime-bodom-hk-people.mjs`, `crime-bodom-hk-cast.mjs`), the killer's
shadow + blade, tent states, mist, glints, birds, ripples and light changes stay code on top; oldcel finish over all.
Keeps: story facts, `DESIGN-SETS-HK.md` light states (section 2) as the palettes, section 6 attack rules, section 7
intent + timings, must-read sizes (`DESIGN-SETS.md` section 7). Retires: the 3D set drawing (part c).
Prompt for Sol: `SOL-PLATES-PROMPT.md` (same folder). Lessons from `sol-hero/trace-test-01.jpg`: baked vignette
and grain trace into dark blotches and speckle, airbrush glows trace into bands, so the plates are painted without
them (finish, glow and mist come from code).

## 0. The 2.5D model (one rule for every shot)
- Plate = Sol PNG, 9:16, traced to filled paths (vtracer stacked mode, so lower shapes run on under upper ones).
- Layers back to front: `sky` d 0.1, `far` d 0.3, `mid` d 0.6, `near` d 1.0, `fg` d 1.6 (d = parallax weight;
  a plate may set its own d per layer). Code items sit in a layer or between two (depth slot), like `B.put`.
- Camera key `t: x, y, z`: (x, y) = frame centre on the plate in fractions (0..1 from left / from top), z = zoom on
  the `near` layer (1.0 = the plate width fills the frame width). Layer L at time t: centre
  `cL = c0 + (c - c0) * dL`, zoom `zL = z0 * (z / z0) ^ dL` (c0, z0 = the shot's first key). Pan = parallax, push =
  near grows faster than far, crane = y. Ease `soft` (sets3) unless named.
- Coverage: the back layer covers the frame at every t: `|cL - 0.5| <= 0.5 - 0.5 / zL` on x and y; z >= 1.08 at
  the first key (8 % overscan; Sol keeps the outer 8 % free of anything important). Line weight: z <= 1.5 on
  `near` (traced ink grows with z); `fg` passers may reach 1.9. People ink K = plate ink at that z (one number per
  shot, logged).
- Life: `drift` = seeded sine sum (no Math.random) +-6 px at 0.3 Hz on every shot that has no other move; `hand`
  = handheld +-12 px 1.5 Hz; jolts as named. Every shot moves.
- Holes: where a layer slides off what was behind it, the trace-time backfill (the behind layer's edge colour under
  the front layer's footprint, dilated by the shot's max relative shift) shows. Check: render the extreme keys of
  every shot on magenta; magenta > 0.1 % of the frame FAILS.
- Light changes on a plate are exact palette work on paths, never a filter: `relight(region, map)` swaps fills in
  a hand-drawn region (lamp out, wedge off); `remap(plate, LIGHT.<state>)` maps every fill by band to another state's
  ladder (2 shots, below). Cut-outs: `cutout(region)` lifts traced paths into their own group to hinge or slide
  (moss mat, kiosk shutter, court door, painted bike B hidden in 5 and 26).

## a. Plates (14 painted + 2 piece sheets; 2 shots by remap, fallback plates named)
Per plate: shots, light, framing, horizon / eye line (fraction from the top), layer split, what stays code.
Split rule for all: the builder draws 2-3 depth polylines per plate in `plates/<id>.layers.json` (horizon, far/mid,
mid/near) and assigns each traced path by its BASE point (lowest y): above the horizon -> far (sky if it touches the
top and is a sky colour), between lines -> mid / near; `fg` = named rects. Tall things (pines) go by their base.

| id | shots | light | framing (9:16), key positions in plate fractions | eye line |
|---|---|---|---|---|
| p01 | 1, 4, 15, 16 | DAWN | inside the tent from low at the foot end up the lake-side canvas (hero 01 framing); ridge pole diagonal top right, lantern dark (0.72, 0.18); sun's 3 hard rings at (0.30, 0.36); pillow row y 0.55 (4 rolled jumpers at x 0.14 / 0.34 / 0.54 / 0.74); ground sheet 0.58-0.92; forest-side wall at the right (0.80-1.0) | pillow row 0.56 |
| p02 | 11 | NIGHT (lamp on) | hero 11 framing: open flap left (0.02-0.30, 0.05-0.62) on the night lake + stars; warm canvas; lantern lit (0.68, 0.17) with hard glow rings; pillows 0.47-0.52; rug, mug (0.32, 0.62), radio (0.52, 0.63), map (0.80, 0.65); Nils's shoes pair (0.45, 0.85), each shoe 0.19 wide | rug edge 0.56 |
| p03 | 2, 18, 33 | DAWN | hero 18 framing, from the water at reed height: sky flat bands 0-0.38; pines + birches right, far forest line left; grassy bank with stones; the EMPTY tent spot (worn grass) at (0.62, 0.53), 0.42 wide; bikes half hidden at the right edge; water 0.56-1.0 with reflections, lily pads; cattails bottom left + right | bank 0.55 |
| p04 | 10 (remap), 17, 24b | DAWN | from inside the pine edge, eye 1.2 m: big trunk at the left edge; mid trunks at x 0.25 and 0.80; through them the empty tent site (0.55, 0.58) 0.38 wide, bikes (0.76, 0.57), birch + towel line (0.38); pale lake 0.46-0.54, far shore 0.40-0.46; forest floor + path 0.60-1.0; gap for 24's figure at (0.68, feet 0.86) | far waterline 0.46 |
| p05 | 13, 14, 19 | DAWN | close and low at the tent's flap end, no tent: dew grass 0.55-1.0 (ticks, clover), a peg (0.30, 0.78) with its guy rope from the upper left, the bank and reeds 0.40-0.50, pale lake 0.30-0.40, far shore 0.28, sky above; the tent's place = the left half of the mid-ground, left empty | lake line 0.30 |
| p06 | 3, 5, 20, 21, 22, 26 | MORNING | hero 03 framing, high three-quarter: sky 0-0.25, far shore 0.25-0.30, grey lake 0.30-0.42, reeds right; bikes A (0.12, 0.42) and B (0.30, 0.40) by the pines left; birches; the empty site (0.45, 0.62), 0.55 wide; shore path from the bottom-left (0.0, 0.70) to the site; stones + leafy fg bottom | far shore 0.28 |
| p07 | 7, 8a, 8b, 8c, 9 | GOLD | the forest track's end at the shore: track enters left (0.0-0.35, 0.55-0.70) between pines / birches with a split-rail fence and curves down to the lower right (0.40-0.80, 0.85-1.0); right half: gold lake 0.44-0.66 with flat glitter, low sun disc + 3 hard rings (0.78, 0.36); arrival birch (0.30); empty grass at (0.66, 0.66) where the tent goes; dark pine-crown fringe over the top edge 0-0.12 | far shore 0.42 |
| p08 | 12, 32, 34, 28 (remap) | DAWN | from the reed spit across the lake: sky 0-0.42; far shore band 0.40-0.47 (the tent shore, pines; the tent's spot (0.50, 0.46)); open water 0.47-0.72; the spit: reeds rising up both sides (left tips up to 0.53, with a gap at (0.19, 0.54)), the hummock with sedge at (0.50, 0.85), a canvas satchel; lily pads, duckweed edge | far shore 0.46 |
| p09 | 25 | MORNING | forest floor 500 m in, close: moss lumps, blueberry, ferns; fallen log across at y 0.55; stump right; pines beyond; the moss mat (0.50, 0.80) 0.35 wide, a plain closed mat; far clearing at (0.15-0.35, 0.45) for the search line | log top 0.52 |
| p10 | 23, 24a | HOSPITAL | the 1960 room: window in the left wall (0.0-0.30, 0.20-0.55) with a birch branch outside; the window pool as a hard parallelogram on bed + floor; bed from the back wall to the lower right, pillow (0.55, 0.45); clock (0.72, 0.18) with NO hands; chair + folded leather jacket right; cabinet with lily-of-the-valley in a glass; bed knob fg lower right | mattress 0.50 |
| p11 | 27 | DUSK | the kiosk big (0.15-0.85, 0.25-0.75), hatch open (0.50, 0.45) with the shutter propped up on 2 sticks, bulb + shelves inside, nobody; gravel road 0.75-1.0 with the warm wedge painted hard; lake behind left with the low orange band; bicycle with basket, bottle crate, birch right | road 0.78 |
| p12 | 29 | LAB | 2004 bench top filling the lower half; kraft paper sheet (0.50, 0.68) empty; tube rack (0.78, 0.60), steel tray + tweezers left, microscope back right; angle lamp head (0.30, 0.25) with its warm pool as 3 hard rings on the paper; cool back wall with shelves, no labels | bench edge 0.55 |
| p13 | 30 | STAIR | 2004 flat door: frame x 0.30-0.70, door open inward; hall behind with the warm pendant (0.55, 0.15) in frame, coat on a peg, shoe rack; stairwell: terrazzo floor, green dado, frosted window right; doormat | threshold 0.86 |
| p14 | 6, 31 | COURT | 2004 courtroom, tall: herringbone parquet 0.50-1.0 with the worn path and blind-stripe shadows; Nils's chair (0.38, 0.62) seen from behind-left, its feet at 0.74; dais + judges' table 0.30-0.45 with 3 high-backed blue chairs (empty), carafe, glasses, mic, blank folders, gavel block (no gavel); 3 tall windows left; corridor door far right (0.82, 0.25-0.45) closed | table top 0.38 |
| k1 | tent pieces (2, 3, 9, 10, 12-14, 17-22, 33, 34) | DAWN + MORNING | green key sheet: A standing, three-quarter from the lake side; B the same from the forest side; C flat collapsed, high three-quarter (morning); D flat collapsed, low from the water (dawn) | - |
| k2 | bike pieces (5, 9, 14, 26) | MORNING | green key sheet: B (teal) front close: nacelle with an EMPTY ignition ring, handlebar, tank top; A (red) nacelle + handlebar smaller | - |

Remaps (no painting): **10** = p04 -> `LIGHT.NIGHT` ladder (fallback: paint p04n, same composition at night with
the lamp-lit tent standing). **28** = p08 -> `LIGHT.DUSK` ladder, orange only in the sky's lowest band (fallback:
paint p08d, the open dusk lake). Both are judged on a still before their shot is built.

**Layers per plate** (default rule above, plus): p01 canvas + rings = far (d 0.6), ridge pole + lantern = mid (0.8),
pillows + sheet = near, the folded blanket and kit at the bottom edge = fg. p02 the flap's night view = sky / far,
canvas = mid, pillows / rug / mug / radio / map = near, shoes + flap edge = fg (shoes: backfill = rug colours).
p03 / p08 cattails and spit reeds = fg (backfill = water bands). p04 left trunk = fg passer, mid trunks = mid. p07
crown fringe + fence posts = fg. p10 bed knob, p12 lamp head, p13 left jamb = fg. Interiors have no sky layer.

**Stays code, per plate:** p01 sleepers in bags (`bag` option, D1 order and colours), the killer's shadow on the
canvas (clipped to the canvas region), slit, blade tip + glint, dew bead, shake / bulge warps of the canvas paths,
jolts. p02 sleepers, lamp flicker (glow ring alpha +-6 %), ember, moths, stars, lake ripples in the flap. p03 tent
(k1 A + warps), its reflection, killer (2), man (33), birds, mist bands, lily-pad bob, reed sway, binocular mask (33).
p04 tent (k1 B), shake, figure + red points (24), lamp-lit canvas + lamp out (10), mist. p05 tent canvas edge
(standing in 13-14, collapsed corner in 19), boots, bike piece + key + glove hand, marks, dew sparkle, the drop.
p06 flat tent (k1 C), Nils, carpenter, crowd legs, prints, gulls, sun patches, bike piece. p07 bikes + riders,
teens, dust, tent (9), glitter twinkle, swallows, bike piece + hand + key (9). p08 boys, binoculars, glint, grebes,
tiny tent (k1 D), rings / streak / star (28). p09 search line, hand, mat cut-out lift, shoes (HIDDEN), shafts, motes.
p10 Nils, clock hands, branch shadow. p11 keeper, campers, shutter cut-out fall, wedge relight, moths, fly-paper.
p12 shoes (EVIDENCE), gloved hands, swab. p13 Nils 62, officer hands, cuffs. p14 Nils 62, judges, gavel, door
cut-out + shaft, motes.

## b. Shots: plate + 2.5D keys (section 7 timings and intent kept; departures marked DEP)
Keys `t: x, y, z` as part 0. fg/near d as part a. Each row keeps its "must read" (sizes are code people / props
scaled to the shot's z; the plate positions above are chosen so they fit).
| # | s | plate | keys | moves, passers, code life (section 7 intent) |
|---|---|---|---|---|
| 1 | 2.6 | p01 | 0: .50 .50 1.10; 2.6: .47 .47 1.22 (`push`) | frame 0 = hero 01 framing; blanket fg slides down-left; slit 0.25-0.4, tip 0.4-0.9, glint 0.9; dew bead runs |
| 2 | 1.4 | p03 | 0: .60 .50 1.40; 1.4: .63 .49 1.48 | reed fg (d 1.8) passes low left; tent SHAKE 0.2-1.2; killer 640 px pressed to the canvas, back only; birds 0.5 |
| 3 | 2.4 | p06 | 0: .50 .46 1.10; 2.4: .50 .61 1.30 | crane down = y down + push; flat tent 60 % width at 0; Nils's hand 150 px, fingers twitch 2.0; gulls |
| 4 | 3.2 | p01 | 0: .42 .44 1.28; 3.2: .38 .42 1.36 | Anja's bag foot (code, fg d 1.6) at the lens; jolts 0.3 / 1.2 s (+12 px, 0.15 s decay); canvas SHAKE; arm shadows 500 px |
| 5 | 2.4 | p06 + k2 | 0: .36 .46 1.40; 1.0: .37 .48 1.40; 2.4: .40 .63 1.45 | k2-B (fg d 1.6, painted B hidden) slides out up-left = handlebar passes; empty ring 150 px; feet end at (560, 1250), 420 px |
| 6 | 2.8 | p14 | 0: .38 .64 1.45; 1.3: same z 1.47; 2.8: .52 .40 1.30 | ankles at 5's spot and size; crane over his shoulder = y up, chair back fg slides down; gavel down 2.2, 220 px |
| 7 | 2.8 | p07 | 0: .40 .61 1.30; 2.8: .48 .565 1.16 | DEP: riders come down the track's end toward the lens (gold lake behind), not on S3; camera pulls back; fence posts (fg) pass left; dust; riders 640 px |
| 8a | 2.55 | p07 | 0: .38 .58 1.35; 2.55: .42 .56 1.30 | arrival birch (fg) passes; D6 all four off the bikes; heads 180 px |
| 8b | 2.65 | p07 | 0: .50 .55 1.35; 2.65: .56 .52 1.15 | HERO 8: from behind Nils + Maila the gold lake opens (pull back right), lake 30 % at the end; swallows |
| 8c | 2.3 | p07 | 0: .60 .60 1.30; 2.3: .61 .59 1.36 | Seppo + Anja, push |
| 9 | 3.0 | p07 + k2 | 0: .60 .61 1.30; 3.0: .60 .40 1.28 | DEP: the dark edge = the crown fringe over the top (tilt up); tent pitched (k1 A) at (0.66, 0.66); k2-B GOLD remap fg with hand + key 150 px; branch dips 1.4 |
| 10 | 3.0 | p04 NIGHT | 0: .54 .54 1.12; 3.0: .55 .55 1.20 | creep between framer trunks (fg out left); lamp-lit tent (k1 B + relight) 425 px; lamp out 1.8 (relight + ground ring off) |
| 11 | 2.5 | p02 | 0: .44 .61 1.30; 0.6: same + drift; 1.8: .56 .48 1.22; 2.5: .57 .47 1.24 | HERO 11: shoes 270 px low in frame, flap edge fg slides out left; pan up to the faces (165 px); ember fades |
| 12 | 2.0 | p08 | 0: .47 .445 1.25; 2.0: .53 .445 1.26 | tele drift; tiny tent (k1 A far) 150 px at (540, 1000); glint 0.6 / 1.5 at the reed gap (frame ~(115, 1180)); log its spot for 32 |
| 13 | 2.5 | p05 | 0: .50 .61 1.30; 2.5: .48 .58 1.22 | retreats low before the boots (260 px, soles on the grass line) walking from the tent side to the lens; tent canvas edge standing |
| 14 | 2.4 | p05 + k2 | 0: .55 .45 1.20; 2.4: .57 .46 1.27 | k2-B DAWN remap fg (ring 200 px, key 260 px), plate behind at blur 3; key out 1.2 (glove hand) |
| 15 | 1.6 | p01 | 0: .44 .50 1.42; 1.6: .50 .50 1.42 | trucks right against the shadow's slide left (canvas d 0.6 lags = parallax); Nils's face 300 px |
| 16 | 2.2 | p01 | 0: .58 .40 1.30; 1.3: .63 .52 1.42; 2.2: .635 .525 1.44 | tilt down from the bent shadow to Anja (350 px, low; DEP: low centre-right, the plate fixes her side); eyes open 1.5 |
| 17 | 2.2 | p04 | 0: .54 .52 1.12; 2.2: .50 .52 1.14 | left trunk (fg d 1.8) slides left; `hand` x2; tent (k1 B) 460 px, bulge / shake; killer not drawn |
| 18 | 2.2 | p03 | 0: .54 .50 1.12; 2.2: .48 .51 1.14 | HERO 18: crab left, cattails (fg) slide right; COLLAPSE (k1 A warps -> flat D), pole break 150 px; mist bands roll in 2.0. DEP: seen from the water (hero 18), not from the forest |
| 19 | 3.0 | p05 | 0: .52 .58 1.20; 3.0: .50 .63 1.38 | push down; marks 380 px each (no dew), dew around, a blade springs back; the drop falls off the collapsed canvas corner (code) |
| 20 | 2.6 | p06 | 0: .38 .62 1.35; 2.6: .45 .60 1.30 | leads the carpenter along the path (truck right with him); stops dead 1.6; head 190 px, eyes y >= 780. DEP: on the site plate, he walks toward the flat tent |
| 21 | 3.2 | p06 | 0: .50 .58 1.30; 3.2: .52 .60 1.38 | HERO 21: his shoulder + cap (code, fg d 1.6) pass left; Nils 600 px on the flat tent; hard warm sun patches on Nils |
| 22 | 4.2 | p06 | 0: .52 .46 1.12; 2.0: .56 .58 1.25; 4.2: .60 .64 1.40 | crowd legs (fg) pass; crane down to the prints, 200 px each at the end |
| 23 | 2.6 | p10 | 0: .42 .40 1.25; 2.6: .44 .42 1.32 | bed knob (fg) passes; clock hands tick; branch shadow moves in the pool; face 210 px |
| 24 | 2.8 | p10 -> p04 | 0: .46 .43 1.30; 0.9: .46 .44 1.34; CUT; 0.9: .62 .60 1.30; 2.8: .615 .60 1.33 | ONE cut; figure 760 px in the trunk gap, black, no face; red points in over 4 frames at 1.1; bright mist bands |
| 25 | 4.6 | p09 | 0: .46 .48 1.12; 2.0: .50 .60 1.30; 4.6: .51 .64 1.42 | search line walks toward the lens; the hand from the frame top (D6) lifts the mat cut-out 2.75-3.45; shoes 300 px; shafts, motes, ferns |
| 26 | 2.8 | p06 + k2 | 0: .38 .46 1.40; 2.8: .42 .47 1.40 | orbit = truck with k2 (d 1.6) against the plate; B ring empty 200 px, A's nacelle upper left; crowd legs pass |
| 27 | 2.8 | p11 | 0: .45 .55 1.12; 2.8: .49 .48 1.28 | push along the road; keeper 300 px in the hatch; shutter cut-out falls 2.2 (0.4 s), wedge relight off; moths |
| 28 | 2.8 | p08 DUSK | 0: .40 .55 1.20; 2.8: .42 .62 1.32 | sinks toward the water (y down + push); spit reeds (fg) pass left; rings 300 px close 2.2; far bulb + broken streak; first star |
| 29 | 6.6 | p12 | 0: .44 .52 1.15; 2.5: .50 .58 1.30; 6.6: .53 .62 1.42 | lamp head (fg) passes top left; swab touches 2.6; shoes 360 px each |
| 30 | 2.4 | p13 | 0: .50 .48 1.20; 2.4: .50 .47 1.30 | left jamb (fg) passes; cuffs click 0.8 (400 px, y ~1690); face y ~800, 250 px; hall lamp in frame |
| 31 | 6.0 | p14 | 0: .44 .54 1.15; 2.6: .47 .52 1.22; 6.0: .48 .50 1.30 | D6 judges standing; head bows; door cut-out opens 2.4 + hard shaft behind his head; head 235 px |
| 32 | 4.0 | p08 | 0: .35 .55 1.45; 1.8: .44 .61 1.30; 4.0: .46 .61 1.28 | starts on the glint at 12's spot, pulls back + rises to the boys from behind (heads 150 px); plumes (fg) pass; grebe dives 2.0 |
| 33 | 4.5 | p03 + mask | 0: .56 .48 1.24; 3.0: same; 4.5: .58 .47 1.28 | in the mask; shake 7 Hz +-10 px + drift +-20 (keys keep 30 px off the coverage edge); collapse, man up 2.6 (430 px), walks right into the pines; tent 510 px |
| 34 | 3.5 | p08 | 0: .50 .60 1.40; 1.4: .52 .58 1.36; 3.2: .50 .46 1.20; 3.5: drift | DEP: faces 260 px in profile at the bottom (fg), not frontal; then over their heads to the flat tent (k1 D far); cut to black on the trees |

## c. Lib changes (builder chunks of 3-4 items; each ends with its sheet + a measured still)
New files (all deterministic; seeds from ids, no clock):
- `tools/svg2d/plate-trace.py`: PNG -> 2x Lanczos upscale -> `vtracer` (python module, installed; colormode color,
  hierarchical stacked, filter_speckle 6-8, color_precision 6, layer_difference 16, mode spline) -> fills snapped to
  the plate's own palette (k-means <= 40 colours) -> `assets/plates/bodom/<id>.json` {w, h, paths: [{d, fill, bbox,
  base}]}, with the layer from `storyboards/series/crime/bodom/plates/<id>.layers.json` (polylines, fg rects, named
  regions for relight / cut-outs, backfill on/off). Target <= 6000 paths a plate; log the count.
- `tools/svg2d/lib/plate25.mjs` (generic, not Bodom-only: Erlking's gallop parallax can use it): `loadPlate(id)`,
  `cam25(keys, t, o)` -> per-layer {c, z} + drift / hand / shake, `drawPlate(P, cam, slots)` (layers back to front,
  code items put into depth slots), `coverage(P, keys)` (throws on a gap), `relight(P, region, map, u)`,
  `remap(P, ladderFrom, ladderTo)`, `warp(group, fn)` (moves path points: sway, shake, bulge, ripple), `cutout(P,
  region)` -> a group to hinge / slide / hide, `inkAt(cam)` -> people ink K. Add its rows to `tools/svg2d/API.md`.
- `tools/svg2d/lib/bodom-tent2d.mjs`: k1 pieces + states STANDING (breath warp), SHAKE (4-5 Hz ripples, ridge
  +-6 cm), BULGE (radial warp), COLLAPSE (front-first vertical warp to the ground line with `tentD`'s t0 formula and
  0.45 s ease, front pole break, then cut to the flat piece on the settle frame under the air-puff), FLAT; interior
  canvas FX on p01's canvas region: `shadowOnCanvas2D` (killerOutline filled with the DAWN cast-shadow colour,
  clipped), slit, blade tip <= 0.18 m + one 30 px glint, dew bead.
- `tools/svg2d/lib/bodom-p25-shots.mjs`: `SHOTS` = part b rows {plate, s, keys, d overrides, people, props, fx},
  `shotFrame(id, t)`; people via `drawTeen` / `drawCast` / `drawKiller` with `light` = the plate's state, size from
  must-read, ink from `inkAt`; 2D fx: mist bands (hard-edged, colours from `LIGHT`), birds, ripples, glints, rings.
- `tools/svg2d/scenes/bodom-plates-sheet.mjs`: per plate the PNG vs the trace, layers in false colour, path count,
  and every shot's first / last / extreme frames on magenta (holes) at full size + a phone row.
Kept from sets3: `crime-bodom-sets3.mjs` `LIGHT` (palettes, ladders for remap, mist / shadow colours), `STATES`,
`soft` / `push` / `smooth`, `camKeys` (key interpolation reused by `cam25`); timing helpers `tentD`, `KILLER_OUT`,
`frame0Fig`, `F0_*` (bodom-s3-tent), `matU`, `floorHand`, `LEN` (far), `DUR` (rooms, shots), `gavelLift`, `doorAt`,
`swabAt`, `cuffAt` (2004), `binoMask` (props); cast lib `cuffsSvg`, `oldShoe` (+ states MARKS / HIDDEN /
EVIDENCE), hands. Retired for the board (files stay until delivery, then the director decides): all 3D set
drawing in `bodom-s3-shore`, `-far`, `-rooms`, `-2004`, `-shots` (cams + frames), the 3D tent volumes and interior
of `bodom-s3-tent`, 3D bikes / shoes / gavel / shutter / moss mat in `bodom-s3-props`, `mkCam` / `proj` / `mesh3`
use in sets3 (stays exported for the old sheets).

| chunk | items |
|---|---|
| T1 trace kit | (1) `plate-trace.py`; (2) layers.json format + base-point assignment + backfill; (3) plates sheet (trace vs PNG, layers, counts); (4) trace p01-p03 + k1 when they land |
| T2 plate25 | (1) load / draw with depth slots; (2) `cam25` + coverage + drift / hand / shake + `inkAt`; (3) relight / remap / warp / cutout; (4) selftest: same frame twice = same SVG, a gap throws, remap round-trip |
| T3 tent2d + canvas | (1) k1 pieces + STANDING / SHAKE / BULGE; (2) COLLAPSE -> FLAT cut; (3) p01 canvas FX: shadow, slit, blade, glint, dew; (4) mist bands, birds, ripples, glints |
| T4 PROOF | rows 1, 11, 18 in `bodom-p25-shots.mjs`; people placed + sized (must-read); draft + oldcel finish; strips -> STOP for Jonny |
| T5 night / dawn shore | rows 2, 33 (mask, man) on p03; 17, 24b on p04; 10 (NIGHT remap still first, then the row); 4, 15, 16 on p01 |
| T6 close + morning | k2 + key states + remaps; rows 13, 14, 19 on p05; rows 3, 5, 20, 21, 22, 26 on p06 |
| T7 gold + spit + forest | rows 7, 8a-c, 9 on p07; 12, 32, 34 on p08; 28 (DUSK remap still first); 25 on p09 (mat cut-out) |
| T8 rooms | 23, 24 (cut) on p10; 27 on p11 (shutter, wedge); 29 on p12; 30 on p13; 6, 31 on p14 (door, gavel) |
| T9 checks | full board, holes + coverage on every shot, sizes vs must-read, eye lines, phone sheet, 12 fps strips of 1, 2, 4, 17, 18, 24, 33, finish |

## d. PROOF first: shots 1, 11, 18 (Jonny judges the MOTION before anything else is painted)
- Sol paints p01, p02, p03 and the k1 tent sheet first (they open `SOL-PLATES-PROMPT.md`); the rest waits for
  Jonny's yes on the proof (if the route fails, 11 images are not spent).
- Built by T1-T4 only. Proof pack: the three shots as one draft MP4 with the oldcel finish; per shot first / mid /
  last frame at full size; 12 fps strips of 1 and 18; the traced plate next to Sol's PNG (does the trace keep her
  quality?); a phone sheet. Judged: parallax reads as depth, not sliding cards; code people sit in the plates (ink,
  colour, light); 18's collapse on a painted shore; no holes; the finish.
- Passes -> Sol paints the other 11 plates + k2 in one run; T5-T9 follow.

## Open (director / Jonny)
1. Tent route: k1 traced pieces + code warps (plan) vs a pure-code 2D tent in Sol's flat style. The flat tent (3,
   20-22) as a painted piece matches best, but bends "tent stays code": the piece is code-placed and never painted
   into a plate.
2. Remaps: 10 (NIGHT from p04) and 28 (DUSK from p08, a D5 hero). If either still is weak, paint p04n / p08d (16
   plates).
3. Departures to log in CAMLOG: 7 (track's end, riders toward the lens), 9 (dark edge = crown fringe), 16 (Anja's
   side), 18 + 33 (seen from the water, as hero 18), 20 (on the site plate), 34 (profile faces).
4. Sleeping-bag colours: Sol's heroes have Maila green, Nils rust (01) / both green (11); D1 says Maila rust, Nils
   olive, Seppo navy, Anja mustard. Bags are code: keep D1 unless Jonny picks Sol's.
5. Sol's hero sizes are 941 x 1672; ask for the largest tall size. Below ~1000 px wide the 2x upscale before tracing
   carries the curves; detail stays as painted.
6. Frame cost: ~6000 traced paths x 5 layers per frame; measure on the proof (T2), cache each layer as one `<g>`
   string keyed on plate id + layer (exact inputs only).
