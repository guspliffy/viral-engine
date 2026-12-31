# Hand of Glory: sets, props, light, MOODS (Opus, 10 Dec 2026, v2 for STORY.md v2)

Folklore Lechuza look only (paper 4): painterly hand-cut shapes, 2-3 tone patches per shape, seeded marks, `lightBlobs`
in screen blend, one MOODS table, `LK.grade()` + vignette + grain. Never crime code (`oldcel`, kit skins, inks).
v2: shot numbers, views and moods follow STORY v2 (no flashback); D1-D7 accepted by the director (section 8).

## 0. Reuse (named) and new
| what | source | use |
|---|---|---|
| palette engine `makeLook`, `BASE_SRC`, `lightBlobs`, `patches`, `dabs`, `wob`, `ink`, `smoothPath`, `paint`, `grain` | `tools/svg2d/lib/folklore/look.mjs` | THE look; this video brings only its src keys (section 5) |
| camera + staging `cam`, `camBeats`, `toScreen`, `place`, `fire(LK,x,y,s,t,level,seed)` | `tools/svg2d/lib/folklore/sets.mjs` | every view is a world plate + a camera; the hearth fire = `fire()` |
| `SETS.houseOutside(LK, C, {window, door})` | same file | S3 far farmhouse (shots 31, 31b), called as is; drop its `front` layer (fence + grass blades: paper says no foreground grass) |
| `flat()` + `layer()` (internal) | same file | D1 accepted: exported (no output change), not copied |
| stone courses `course()` | `legend-changeling-sets-hearth.mjs` l.59 | PORT the shape code (re-key to `LK.M`) for the fireplace breast + the inn front |
| coal bed `coalMound()` | same file l.101 | PORT for the embers state (shots 19-26b) |
| perspective stair maths in `stairsLow` | `legend-krampus-sets.mjs` l.521 | PORT the riser/tread projection for `stairsDown` (shot 4) |
| side flight `stairSide` | `legend-hide.mjs` l.601 | PORT the profile flight for `stairsSide` (19, 20b, 21) |
| `heather(c,o)` stems + blooms recipe (34 seeded stems on 2 rings) | `legend-scotland.mjs` l.154 | PORT to 2D screen px for the moor |
| `windowPanes` pane + came split | `legend-perchta-sets.mjs` l.317 | PORT the layout for the casements (its sky hexes replaced by `LK.M`) |
| stoneware jug outline | `legend-hide.mjs` `jug` l.198 | PORT the body path for the milk jug (rescaled 22 cm, blue band) |
| CHAIR / BUCKET sizes | `legend-banshee-sets.mjs` l.63, 74 | reference only; our seats are set by the stock knees |
NEW: the settle, wing chair, inn table, door with swing bar, deep casements, gun + pegs, the inn front, dry-stone wall,
gibbet, signpost, crow, the hanged arm, the gang + lantern-men cut-outs (Fable design 4). Older libs (Krampus, Perchta,
Banshee, Scotland) carry their own palettes: we PORT shapes only and never call them (two palettes in one frame = FIX).

## 1. World scale and contact points (stock cast, `k` = px per head height)
Girl = stock `child`, 148 cm: hh_c = 29.6 cm. Father, thief = stock `man`, 178 cm: hh_m = 26.2 cm. In any view with
`s` px/cm at the subject depth: `k_child = 29.6 s`, `k_man = 26.2 s`.
| contact | height (cm) | in hh | who / action |
|---|---|---|---|
| settle seat top (front edge) | 38.5 | child knee 1.30 | girl seated from frame 0; `run` off it (17b); seat depth 42 |
| wing chair seat (S2) | 49.3 | man knee 1.88 | father asleep sitting; `stand` up in 26b |
| table top (S1) | 72 | child hip 2.43 | mug, jug, the Hand lying (Fable `table` state); she reaches at 72-90 |
| door bar: pivot staple L jamb, open hook R jamb | 102 | child 3.45 (`reach` = 10 below shoulder 112) | barred at the start; his mitten lifts it upright (16, insert); she drops it (17b) |
| bar grip knob when upright | 127 | child 4.3 (`point` hand ~131) | girl `point`, then the bar swings down into the R hook in an insert (D2) |
| bench top / bucket bail (by the door) | 60 / 90 | child 2.0 / 3.0 | girl `reach` + prop arc (22) |
| milk jug handle top | 92 | | girl `turn` + `reach` + prop arc (24b-25) |
| gun pegs (2, 90 apart) above the chair, gun centre | 150 | man 5.7 (`reach` 135, `point` ~165) | father, 26b: D8 |
Floors log as `logSurface({id:"floor"})`; seats as `{id:"seat"}` at the heights above (contactcheck).

## 2. Sizes on the phone (paper 5 + Fable DESIGN 5; frame / 3: under 150 px is a blob, lines 6-9 px)
Frame 0: thief k 600, girl k 520 -> 700 by 1.6 s (Fable), her head 426 px; acting faces >= 324 px in 1, 2, 5, 7b, 10,
11, 12, 14, 20. Hero props >= 220 px: door bar (700 px in `door`), milk jug (24b-25 >= 300), beer mug (23 >= 240), bucket
(22 >= 260), gun (26b >= 600), gibbet (29 >= 900 tall), the empty cuff (30 >= 300). Key details >= 70 px: bar hooks,
pegs, the crack, crow, signpost arm, the rag on the cuff. Gang / lantern figures >= 160 px (Fable 4). Edge margin
60 px; dead area <= 20 %; nothing brighter than the subject (the Hand's flames).

## 3. S1 the inn kitchen (moor inn, England 1790s, night): one floor plan, six views
Plan (cm, x west->east 0-600, z south->north 0-480, beams E-W at z 120/240/360, underside 225, limewash over stone).
North wall: stone fireplace breast x 190-400 (mouth x 220-370, 115 high, mantel 150 with pewter + candlesticks, iron
crane + copper kettle, fire dogs, bellows on a nail), plate rack x 430-560 (6 blue-banded plates, hand-placed rims),
rag rug oval before the hearth (braid bands, 5 colours). Settle x 200-370 at z 320 FACING the fire: seat 38.5, back 150
with a hood, 3 fielded panels, a heart cut in the top rail, patchwork cushion, her shawl over the west wing. East wall
(the "front"): plank door z 330-418 (88 x 185), horseshoe over it, cloak peg, unlit lantern on a hook; wash bench z
250-320 with the water bucket; two deep casements at z 70 and 190 (40 x 50, sill 105, reveal 50 splayed), the trestle
table under them x 470-545, z 50-210 (top 72). South wall: long-case clock (tick marks, no numerals). West wall: the
stair flight, 12 risers of 21 / treads 28, rising z 60 -> 396, stairwell opening above z 290-400. Beams: herb bunches,
a flitch of bacon. Story props per view >= 3, all seeded; no lettering anywhere.

| view (builder) | camera / scale at subject | frame layout (home frame px, zoom 1) | shots |
|---|---|---|---|
| `settle` (B1) FRAME 0 | from the hearth, low (eye 70 cm), looking south at the settle front; s 17.6 px/cm (k_child 520; the thief nearer, k 600) | settle back panels fill the whole frame behind her (warm-lit oak, the heart cut out of the rail above her head at z > 1.2); her eye y 830, seat at the bottom edge (y 1920); west wing x 0-110 (shawl over it); thief from the right; world runs down to the flags at y 2600 (her bare foot, his knee) | 1, 2, 3 (backdrop), 5, 6, 7, 7b, 10-14, 17 |
| `settleSide` (B1) | in the room's west half looking east, medium; s 8 (k_man 210, k_child 237) | fire mouth at the left edge (fire() at (60, 1640), s 200), settle in profile at x 340-560 (seat y 1452, floor 1760), she faces left; he stands left of her by the fire; behind them the east wall: the door at (820, 1760) barred, the bench + bucket right of it | 8, 9 (low insert z 2.2 at his boots from her eye line), 15 (rises), 17b (she runs right to the door) |
| `table` (B1) | looking east, high 3/4 down; s 10 at the table front | top plane y 1240 (back) .. 1653 (front); the Hand lying between mug (720, 1400) and milk jug (360, 1380), contact (540, 1420); loaf + board + knife (870, 1290); the two casements behind at x 0 and 1080 (sill y 760; z .85 shows both), panes 2 x 3 in 8 px came; bench + bucket at world x -240 (pan left) | 6 (alt.), 15 (sets it down), 21, 22, 23 (z 1.85 @ mug), 24 (crack, arm through window A, face at B), 24b, 25 |
| `door` (B2) | east wall frontal; s 7 | door centre x 540, floor 1700, top 405; 5 planks, 2 ledges + Z brace, strap hinges right (opens inward to screen right), thumb latch left; pivot staple (176, 986), open hook (904, 986); bar 700 px (down = barred, up = stowed on the pivot, grip knob (176, 811)); lantern (60, 520), cloak peg (1000, 820), horseshoe over the lintel; bench + bucket at x 1180 (pan); the open door clips B3's `moor` plate | 16, 17b (bar insert z 2.4 @ (904, 986)), 18 |
| `stairsSide` (B2) | in the room looking west, flight in profile, rising left -> right; s 5 | risers 105 px, treads 140 px, flight (-100, 1700) -> (1580, 440), camera pans along it; the west wall behind takes her shadow and the climbing glow | 19, 20b, 21 (she runs down) |
| `stairsDown` (B2) the one wide | half up the flight (eye 160 cm) looking east, down over the room; s 3.2 at the settle | foreground left: rail + treads rising out of the top-left (stairwell); mid-left the settle back with her head above it, the thief at its end (the light source), the fire at the left edge; behind on the east wall: the door, the bench + bucket, the table with mug + jug under the casements | 4 |

Bar (D2): a swing bar, never carried. Barred at the start (8 shows it); 16 an insert lifts it upright with his mitten,
then he opens; 17b she `point`s to the knob (127 cm), insert: the bar swings 90 deg down into the right hook (0.25 s,
overshoot 4 deg, BANG) with only her mitten on the knob. 18: the bar jumps 3-6 px in the hooks on each blow, 6
seeded dust flecks fall from the lintel. D3 accepted: 19 / 21 are framed waist-up, translated along the flight, her
big shadow running up the lit wall.

## 4. S2 upstairs room, S3 moor + inn front + farmhouse, S4 crossroads
S2 (B2) `chair`, s 7 (k_man 183): a low room under the roof, rafters sloping from y 0 (left) to 300 (right), limewash,
bare boards. Wing chair 3/4 facing screen left at x 560, seat y 1295, floor 1640; the gun on two pegs ABOVE him on the
back wall (pegs y 590 at x 330 + 960, gun 1085 px from x 100, a powder horn on the right peg); the small east window at
the left (150, 900; 240 x 300; moon); pipe on a stool, his boots by the chair, a snuffed candle on the sill; the
stairwell opening in the floor bottom-left (x -100..400, y 1700-1920) with 5 rail balusters, the glow rising out of it.
Shots 4b (z 1.6 @ his face), 20 (z 1.7), 26 (z 1.7, dark), 26b (z 1 -> pan up to the gun, z 1.3).

S3 (B3):
| view | layout | shots |
|---|---|---|
| `moor` (night) | sky y 0-1150, big moon r 170 at (720, 420); horizon 1150 with 2 far bands; dry-stone wall across at y 1380 (stones 40-70 px seeded, upright copestones = the hand-placed pattern); the track's two ruts from bottom centre to the horizon; heather clumps (ported recipe) at 3 depths, near ones 260 px, grounded in the mid layer; props: a blank milestone, a gorse bush, the inn's sign post at the left edge (painted black bull, no lettering); gang slots at y 1300-1500 (k_man 60-110); also exported as a clip plate for B2's open door | 16 (through the door, then direct: the five rise), 28 (lanterns close in on the thief KNEELING tangled in the heather, bonnet in the mud) |
| `innOutside` | the east front: two-storey stone (ported `course()`), slate roof + chimney smoke, door left, 2 small ground casements right, the upstairs window top centre (540, 760; 300 x 380, 2 x 3 panes), hanging sign; gang slots in front | 27 |
| `farmhouse` | `SETS.houseOutside` (window 1 -> 0) at cam z .55 (house ~400 px), its front layer dropped; our heather + track as `extra`; ground pools for the five `far` flames (Fable 1.4) | 31 (z .55), 31b (z 1.4 @ the window) |

S4 (B3), dawn mist: `gibbet` (29, 29b): two roads cross in an X on a low rise; signpost left (x 250, 4 blank weathered
arms); the gibbet post right of centre (s 3.5: ground y 1650 -> top 250) with its beam running OUT of the right edge, so
the body hangs outside the frame; a real crow (>= 80 px) on the beam near the post (29b: lifts off, 3-pose wingbeat,
8 f a beat, out top-left); ONE gang silhouette (Fable 4, #1 tricorn) at the mist edge at y 1500, k_man 70, watching.
`arm` (30): close against the dawn sky (D5 accepted): the hanged arm hangs from the top edge, the coat sleeve down to the
cuff at y ~1150, the SAME rag as on the Hand (Fable rag #cbb98a / #9c8a62, rope ticks) tied at the cuff, and nothing
below it; flat silhouette (#15121f) with a 3 px dawnLow rim; mist below, the far watcher small at the bottom, hidden by
a mist band drifting over him during the push (1 -> 1.12).

## 5. Palette (`makeLook` src, calm hex; kinds per look.mjs) and light
`LK = makeLook({ name: "glory", src: { ...BASE_SRC, ...below }, state, grade: { cold: "wallMoon", coldAmt: 0.3, warm:
"wallWarm", warmAmt: 0.2 }, vig: 0.18 })`. Surfaces: wall s #86546A (limewash), wallT s #5A3656, floor s #4A3C5E (flags),
floorT s #30284A, wood s #8A5236 (oak), woodT s #5A3229, settle s #7A4430, settleT s #4E2A26, stone w #5A6290, stoneT w
#3C4068, pewter c #A8AEC8, jugBand c #3E5AA8, beer s #9A6424, bread c #C8864A, iron d #2A2433, copper s #C0643A, heath w
#5A3A6A, heathL w #8A4E86, bloom c #B860A0, track s #6A5A6E, dawnSky w #9A98C0, dawnLow c #E8B4A0, mist w #B8BCD8, gibbet d
#2A2030, cutout d #15121f (gang, arm). Emissive, matched to Fable DESIGN 1.2 / 1.5: glory #e9d36a (flame outer: the
colour the Hand casts on set surfaces), gloryRoot #5fb3c4 (flame root: the teal fringe that makes the light "sick"),
gloryHalo #efe39a (Fable's own blobs at the Hand), blaze #ffd98a, blazeEdge #f2a93b, milk #f4f2ec, smoke #cfc8dc, ember
#d8443a, lantern #f2a93b, muzzle #FFF2CC, muzzleHot #FFA040, moonHalo #7E9AD8 (+ BASE lampPool, flame, moonCut).
`state`: FIRE .3, HAND .7, BLAZE 1, DARK .7, LANTERN -.2, DAWN .3, FAR .8.
Fable's lib draws the Hand's own light (#efe39a blobs r 200/420/760 at k 600, rims on people). The sets draw ONLY where
that light falls beyond its outer blob (walls, stairwell, door, table, moor) and never repeat Fable's blobs.

All blobs = `lightBlobs(x, y, radii x C.z, col, alphas, seed, squash)`, centres in home-frame px through `toScreen`.
| state | where it falls | radii / colour / alphas / squash |
|---|---|---|
| FIRE(f) | `settle`: off left (-260, 1150), warm on her left cheek + west wing; `settleSide`: mouth (60, 1600); `stairsDown`: fire at the left edge | [1200, 760, 420] / [1000, 620, 320] / [520, 300, 150]; lampPool; [.10 .14 .20] x f. f = .85 shots 1-17; the slam's draught (17b) drops it to .45 in 0.4 s (sparks up the flue); .35 embers 19-24b; .15 coals only (`coalMound`) 25-26b |
| HAND | the set fall around the Hand's flame row, offset toward the 4 lit fingers (the dark thumb side gives none) | outer ring [1100] gloryRoot .06 + [900, 700] glory [.08 .10]; on the table squash .45 + a wall pool on the casement wall behind [520, 300] glory [.10 .14]; gutter: -15 % radius, -30 % alpha for 3 f with Fable's |
| SPREAD | shot 4: a stair wash (150, 600) squash 2.2; 4b + 20: a blob at the opening (150, 1800) squash 1.3, his face lit from below-left; 20b: a hand-cut trapezoid climbing the stair wall in 1.2 s, crossed by 5 baluster shadows (under .35) | wash [600, 360] glory + [700] gloryRoot .06, alphas ramp 0 -> [.12 .18] over 2.0 s; [900, 520, 260] [.10 .14 .20]; trapezoid glory .22 |
| DOOR | 16-18: the Hand on the table off-frame right on the same wall: a pool on the door's right half (900, 1000), shadows thrown left; 16 open: a hand-cut trapezoid of spill out of the doorway onto the track (moor plate), his long shadow in it | [700, 400] glory [.12 .16]; spill mix(lampPool, glory, .5) .18 |
| BLAZE | 23-24b: at the Hand + a band along the beams (540, 300) squash .25 | [1500, 1050, 680] blaze [.18 .22 .26] + [1700] blazeEdge .10 + beams [1100] blaze .28; up in 5 f (Fable), held; 24b decays to HAND x 1.3 |
| DARK | 25-26b: the set fall goes to 0 in 8 f with Fable's (the hiss); moon shafts from both casements as hand-cut parallelograms over table + floor (moonCut .24) + a blob per window; smoke in smoke .5; coals FIRE .15. S2: window pool on his face | windows [380, 220] moonCut [.14 .20]; mean luminance >= 22 %: knob 1 shaft alpha .24 -> .34, knob 2 wallMoon |
| MUZZLE | 27: the upstairs pane filled flat muzzle on frames 0-1, blobs at the window; decay x .5 per frame over frames 2-6; gang cut-outs get a 4 px muzzleHot rim on the window side for 2 frames; gang #3's lantern drops and goes out (Fable 4) | [950, 560, 280] muzzle / muzzle / muzzleHot [.35 .45 .60] |
| MOON | moor night: moon (720, 420) r 170 + halo; moonCut rim 3 px on copestones and heather tops; cut-outs get Fable's #9fb0e6 moon rim | [520, 330] moonHalo [.18 .25] |
| LANTERN | 28: 3 lantern men, each lantern a warm pool on the heather + the thief's skirts (first warm chord) | [260, 140, 60] lantern [.12 .18 .30] squash .6 |
| DAWN | 29-30: sky dawnSky -> dawnLow at the horizon; 3 mist bands squash .15 drifting 6 px/s | mist [700, 500, 400] [.25 .30 .35] |
| FAR | 31-32: MOON + houseOutside's window; a ground pool under the five `far` flames (Fable draws them); 31b: window -> 0 over 0.3 s, its pool with it; 32: black, only the five glows fading over the shot | [70, 35] glory [.15 .25] squash .5 |
Luminance: shots 1-5 (first 8 s) 25-40 % mean; every night shot >= 22 %, near-black <= 30 % (B1 measures on its sheet;
knobs: FIRE alphas in `settle`, settle colour, wallMoon). Shot 32 is black by design (D9).

## 6. MOODS per shot (`LK.mood(threat)` first in every frame; relief -1 / calm 0 / threat 1)
| # | view | cam (z @ home px) | light | threat |
|---|---|---|---|---|
| 1 | settle | z 1 -> 1.35 by 1.6 s @ her eye (470, 830) (Fable: girl k 520 -> 700), then slow | FIRE + HAND sweeping R -> L | .45 |
| 2 | settle | z 3.2 @ her eye | FIRE + HAND sliding | .55 |
| 3 | settle (dark-warm backdrop for Fable's insert) | z 2.0 @ (720, 560) | HAND | .60 |
| 4 | stairsDown | z 1 | SPREAD (stair wash) | .70 |
| 4b | chair | z 1.6 @ his face | SPREAD (opening) | .70 |
| 5 | settle | z 2.2 @ (760, 640) | HAND | .60 |
| 6 | settle | z 2.4 @ (780, 900) | HAND, sputter dip (Fable) | .60 |
| 7 | settle | z 1.5 @ (650, 820), over his shoulder | HAND | .80 |
| 7b | settle | z 2.6 @ her face | HAND (green on her face) | .80 |
| 8 | settleSide | z 1 | FIRE + HAND | .65 |
| 9 | settleSide | z 2.2 low @ his boots (from her eye line), push | FIRE + HAND | .80 |
| 10 | settle | z 2.4 @ her face from below (cam y +120) | HAND | .70 |
| 11-12 | settle | z 2.2 @ (560, 780); z 2.0 @ her nose | HAND | .80 / .85 |
| 13 | settle | z .77 @ (560, 2280) (foot: child k 400) | HAND on her sole, FIRE on the flags | .90 |
| 14 | settle | z 3.0 @ her face | HAND | .90 |
| 15 | settleSide -> table | z 1 -> table z 1.2 | HAND | .60 |
| 16 | door -> moor | z 1 / moor z 1 | DOOR spill + MOON | .90 |
| 17 | settle | z 2.6 @ her eyes | HAND | .70 |
| 17b | settleSide + door bar insert | z 1 / z 2.4 @ hook (904, 986) | DOOR, FIRE drops | .60 |
| 18 | door | z 1.6 @ (540, 986) | DOOR | .70 |
| 19 | stairsSide | pans up the flight | HAND from the table (her shadow up the wall) | .75 |
| 20 | chair | z 1.7 @ his face | SPREAD (opening) | .85 |
| 20b | stairsSide (empty) | z 1.2 on the wall | SPREAD trapezoid climbing | .80 |
| 21 | stairsSide -> table | z 1 / table z .85 (both casements, shapes) | HAND, FIRE .35 | .85 |
| 22 | table | pan left to the bucket z 1.4 -> the Hand | HAND + steam | .90 |
| 23 | table | z 1.85 @ mug -> 1.0 | BLAZE | 1.0 |
| 24 | table | z 1.0 (crack at window A, the arm in, face at B) | BLAZE | 1.0 |
| 24b | table | z 2.2 @ jug | BLAZE decay | 1.0 |
| 25 | table | z 1.4 @ the Hand | DARK | .70 |
| 26 | chair | z 1.7 @ his eyes | DARK (moon) | .50 |
| 26b | chair | z 1 -> pan up to the gun z 1.3 | DARK (moon) | .50 |
| 27 | innOutside | z 1.2 @ upstairs window | MUZZLE | .60 |
| 28 | moor | z 1 | LANTERN + MOON, first warm | -.20 |
| 29 | gibbet | z 1 | DAWN | .30 |
| 29b | gibbet | z 1.3 @ the crow | DAWN | .30 |
| 30 | arm | push 1 -> 1.12 @ the cuff | DAWN | .60 |
| 31 | farmhouse | z .55 | FAR | .80 |
| 31b | farmhouse | z 1.4 @ window | FAR, window out | 1.0 |
| 32 | none (black) | | FAR glows fading | 1.0 |

## 7. Builder split (one narrow scope each, <= 2 sets; every view returns `{ back, mid, front, light, A }` like
`folklore/sets.mjs`, A = anchors incl. the section 1 contact points; a sheet per builder: every view x its states)
| builder | owns | scope |
|---|---|---|
| B1 | `tools/svg2d/lib/legend-glory-sets.mjs`, `storyboards/series/legend/hand-of-glory/gs-sheets-b1.mjs` | the core FIRST (LK palette, light-state helpers, SHOT_MOOD table of section 6, shared props: settle, table, mug, milk jug, loaf, bucket + bench); then S1 views `settle`, `settleSide`, `table` (incl. the casements + the crack); measures luminance (section 5) |
| B2 | `tools/svg2d/lib/legend-glory-sets-house.mjs`, `.../hand-of-glory/gs-sheets-b2.mjs` | S1 `door` (+ swing bar), `stairsSide`, `stairsDown`; S2 `chair` (wing chair, gun + pegs, powder horn); imports LK + props from B1 |
| B3 | `tools/svg2d/lib/legend-glory-sets-out.mjs`, `.../hand-of-glory/gs-sheets-b3.mjs` | S3 `moor` (also a clip plate for B2's door), `innOutside`, `farmhouse` (houseOutside); S4 `gibbet`, `arm`; crow; AND all silhouettes: the five gang cut-outs (Fable 4: moor run 2 poses / window head + shoulders), the gloved arm through the pane (24), the 3 lantern men (28) |
B2 and B3 start when B1's core exports LK (palette + props stubs). B2 takes B3's `moor` plate for the door opening and
B1 takes B3's window cut-outs + gloved arm for shots 21-24 (grey placeholders of the right size until they land).
The director's board imports the three files (no registry file, no circular imports). People and the Hand are not
set work (Fable / stock); the sets give their slots and contact points.

## 8. Decisions (D1-D7 accepted 10 Dec; new ones for the director)
- D1 `flat` + `layer` exported from `folklore/sets.mjs`. D2 swing bar, no carrying. D3 stairs waist-up + shadow.
- D4 the thief kneels tangled in the heather (now STORY 28). D5 the body is out of frame above; in 29 the beam runs out
  of the right edge, in 30 the arm hangs from the top edge. D6 the hearth burns down by cause (the slam's draught).
- D7 shot 27's window is the inn's upstairs window: a new `innOutside`; houseOutside only for the far farmhouse.
- D8 NEW: STORY 4b puts the gun on pegs ABOVE him; at 150 cm that is a `point` (hand ~165), not a `reach` (135). Keep
  `point`, or hang the pegs at 135 beside the chair so `reach` works (then 4b shows it beside him, not above).
- D9 NEW: shot 32 is black by design (only the five glows); it breaks the 22 % night rule for ~1.5 s. Confirm.
- D10 NEW: the east wall carries the door, the bucket bench, the table and both casements, so the one wide (4) shows
  every planted object together, and the arm through the pane (24) reaches the Hand on the table under it.
Open: frame-0 luminance on B1's sheet.
