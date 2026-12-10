# The Kishi: sets, props and light (Opus, 10 Dec 2026, for STORY.md v2)

Recipe A, all code, svg2d, the La Lechuza look (paper 4). People and the creature are Fable's (`DESIGN.md`); this file
is sets, props, light and cameras only. Units: plan cm, x east, y south, h up, origin = the house centre on the ground
(the Adze `camera()` convention: yaw 0 looks east, 90 south; pitch + looks down; `project([x, y, h]) -> {x, y, s}`
with s = k px per cm). Stock scale: hh = 25.5 cm (man 6.8 hh = 173 cm, woman 163, elder 143, child k x0.94 = 120 cm),
so `drawStock(..., { k: 25.5 * kcm })`. Rules: no foreground grass layer, whole frame sharp (blur only <= 1.6 px on the
edges of light discs, never on a layer), nothing brighter than the subject, never crime code (oldcel, kit skins, inks).

## 0. One world, three sets (why it is cheap)

S1, S2 and S3 are three regions of ONE plan with one 3D camera: the yard, the house interior and the fence gap are
drawn once and every framing is a named view (section 3). Story geography: the house door faces south down a gentle
slope (ground h = 25 * clamp((y - 300) / 700) cm: the yard rises 25 cm from the house to the gap, so the beads of
shot 19 roll back toward the door); the fence gap is due south of the door, 7.7 m away; the moon is in the south sky,
so it stands "behind him" whenever he faces the house. Wind: the yard fire's smoke drifts EAST (+x) = screen left in
every south-looking view (shot 1: his hair moves against it).

## 1. Plan per set: REUSE vs NEW

### Reused code (copy the named function into the Kishi file, swap its M keys; never import the Adze look)
| from | function | change |
|---|---|---|
| `folklore/look.mjs` | `makeLook` + all painterly helpers (lightBlobs, ink, patches, dabs, wob, grain, smoothPath, taper, paint, compact) | used as is; the Kishi palette is data (section 2) with explicit [relief, calm, threat] stops, the Lechuza way |
| `legend-adze-sets.mjs` | `camera(v)`, `shape()`, `discs()`, `cut/ell/bil/sub/line/px`, `flame()` | copy verbatim (pure geometry); `discs` = the painted fire/moon pools |
| `legend-adze-sets.mjs` | `thatch(poly, ang, seed)`, `beamS(a, b, ...)` | thatch: outer cone + inner underside (sooty keys); beamS: the 16 rafters inside, ties in bark colour (not ochre) |
| `legend-adze-sets.mjs` | `plaster(cam, w, ...)`, `doorIn(cam, o)`, `mat(q, st)` | plaster on curved wall segments; doorIn re-propped: 4 split planks, NO keyhole / iron dots / hinges, add bar + cracks; mat = rolled sleeping mat + winnowing basket weave |
| `legend-adze-sets.mjs` | props `pot`, `smallPot`, `broom`, `ashBasket` | pot: incised zigzag band + kaolin dots; ashBasket -> flat winnowing basket (60 x 8) with flour |
| `legend-mexico.mjs` | `sky()` (stars, hand-cut moon disc, 3 flat halo rings, shade side, craters, streak clouds) | copy, read Kishi keys; moon placed by direction (section 2), not screen px |
| `folklore/sets.mjs` | `fire(LK, x, y, s, t, level, seed)` | import as is (reads M.flame / ember / flameCore); add `still` (shot 11: tongues frozen, 1 px flicker only) by passing t = const |
| `lighttime.mjs` | `lightTimeline` | as is: yardFire, hearth, moon, crack, crackWarm (section 2) |
Not reused: `folklore/sets` hutHearth / houseOutside (bank-level detail; houseOutside has a foreground grass row:
forbidden), Adze `room()` (rectangular, keyhole story), Mexico `house()` / `room()` (adobe, window story).

### S1 the yard at night (rural Angola homestead, 19th c.) - NEW geometry on reused parts
Layers far to near: sky + moon + halo + stars -> two hill bands of the planalto + a neighbour's dark cone roof on the
far ridge (no light) + one far baobab -> millet field band -> the baobab -> the stick fence (far arc) -> the house ->
yard props -> people -> near fence arc only in views that look outward (sticks at the frame SIDES, never a row across
the bottom).
- **House** (round wattle-and-daub): centre (0,0), outer r 230, wall h 185, daub 18 thick; conical thatch: eave ring r 290
  at h 175 (deep dark eave shadow band 25 cm), apex (0,0,440), 3 bark-rope rings on the cone, an upturned clay pot as
  finial (30 cm). Wall: laterite daub, finger-smoothed plaster strokes, 2 bare patches where the daub fell and the
  wattle shows (woven sticks), a kaolin-white triangle band with red-ochre dots at h 55-80 all round. Door south at
  (0,230): opening 72 x 165, posts 10 cm, a split-log sill; leaf = 4 split planks (17-19 cm), dark when shut.
- **Three-stone fire** at (110,590): stones 22 x 18 x 16 on a r 20 triangle, ash ring r 45, sticks fanned like a star;
  blackened pot Ø36 set beside at (150,615); smoke wisps drift east.
- **Story props**: (1) the girl's carved stool (Ø30 seat, h 24, three legs, zigzag-carved rim) at (-10,660), a second
  stool at (230,520); (2) the honey gourd (his gift, shot 5; then stays by the fire): calabash 18 x 26, carved zigzag
  neck, leaf plug, at (75,575); (3) the hen basket outside the door at (140,230) (nights 1 and 3): domed open weave Ø60 x
  45, a flat stone on top, 3 hens visible through the weave (see open item); (4) a lusona (Chokwe sand drawing: one
  looping line round a 5 x 4 dot grid, 80 x 60 cm) traced in the swept dust at (60,720), grandma's story ground; (5) the
  beads on the ground (night 3, shot 19): 14 red + white glass beads on a broken string, rolling from (10,420) to
  (0,320); (6) mortar Ø40 x 55 + pestle 150 at (-260,430); pot cluster (50 / 35 / 25 cm, incised zigzag, calabash
  dipper) at (-180,180); a broom leaning on the wall at (-90,215).
- **Ground**: swept laterite: broom arcs in fans round the house and the fire (seeded dabs, 2 tones), packed darker
  ring under the eave drip line, a moonlit pale patch on the slope where the moon falls (the pale patch behind heads).
- **Stick fence**: circle centre (0,350) r 650; sticks Ø4-7, h 130-165, spaced 9-14, lean ±4°, tips split or forked,
  2 bark ties at h 45 and 110; moonlight between sticks.
- **Big tree**: baobab (imbondeiro, Angola's tree) at (-950,700): bottle trunk Ø260 base, h 950, vertical bark folds +
  ring scars, 7 stubby crooked branches from h 600, sparse leaf clumps (dry season), silhouetted against the halo sky.

### S2 inside the house - NEW round room from reused parts (thatch, rafters, plaster, doorIn, pot, mat)
Layers: sooty thatch underside + 16 rafters converging to a ring at h 380 -> curved wall (6 flat segments per 90°, each
a plaster plane, the kaolin/ochre band continues, soot cloud above the hearth) -> floor (packed earth, swept arcs, a
lighter worn path door -> hearth) -> props -> people -> the door leaf (when the view looks at it).
- **Hearth** (10,20): three stones as S1, fire Ø40, flame 35-50 cm, smoke rising to the apex.
- **Story props**: (1) the grinding stone at (20,-140): lower stone 55 x 35 x 14 with a dished top, hand stone 24 x 9 x
  7, millet grains + white flour, winnowing basket in front at (20,-100); (2) granny's stool at (-70,-30) with a cotton
  spindle (stick 30, clay whorl Ø4, a fluff of carded cotton in a small basket by her foot); (3) the bar: Ø6 x 115
  rough pole, leaning at (-70,200) until shot 25, then across the door in two wooden wall staples at x ±50, h 95;
  (4) the hen basket by the door inside at (75,185) (night 2), hens' heads can turn (shot 11 of v1 now cut: keep the
  param); (5) his stool at (138,-116), back to the NE wall; (6) 3 hanging gourds in fibre slings on pegs, W wall h
  125-160; a seed-millet bundle hung from a rafter at (-60,-100), h 230; the water pot + dipper at (-150,130); the rolled
  sleeping mat at (-120,-160).
- **Door from inside**: 4 planks on 2 crosspieces (h 30, 125), wooden pegs, bark lashings; 3 hairline gaps (0.6-1.2 cm)
  and THE crack between planks 2-3 at x +2, h 118-162, tapering 1.5-3 cm (his eye is at 155). Moon slivers through
  the gaps (cold lines on floor and faces); 2 wall cracks in the daub at 70° and 115°, h 60-140, same slivers.

### S3 the fence gap / path - NEW, small (shares the S1 fence and sky)
- **Gap**: x -45..45 at y ≈1000; two gateposts Ø12 h 180 with forked tops at (±52,998); a bundle of herbs tied to the
  west post at h 140 (a charm that did not work); the dust in the gap carries his footprints pointing TO the house
  although he walked away (story detail, readable in shot 9: 6 prints, toes north).
- **Beyond**: a cleared trodden strip y 1000-1150, then millet: stalks h 170-230, 3 drawn depths (y 1150-1600) then a
  painted band; panicles 20-28 cm, pale and moonlit (the pale band behind his head in shot 30). Path 70 wide: (0,1000)
  -> (30,1400) -> (150,1900) -> (110,2600), swallowed by the dark. Millet stands at the frame sides only.

## 2. Light + colour (`legend-kishi-look.mjs`, the Lechuza way on `makeLook`)

One lib, `LK.mood(threat)` FIRST in every frame along the tension curve; warm relief drains to cold threat. Grade =
Lechuza's exactly: `makeLook({ grade: { cold: "#b6d8f0", coldAmt: 1, warm: "#ff7a1a", warmAmt: 0.2 }, vig: 0.15 })`.
Tone keys `xT` = mix(x, "#1a1040", .28), line keys `xL` = mix(x, INK, .65) (derived in the lib, stock rule); every set,
prop and person colour comes from `LK.M`. Emissive keys (e) never change colour; they grow or shrink (light timeline).

| key | relief (-1) | calm (0) | threat (+1) | use |
|---|---|---|---|---|
| sky0 / sky1 / sky2 | #2a1050 / #4a1a80 / #9a3a8a | #120c48 / #24208a / #5a2aa0 | #04122a / #082e4e / #0f5060 | zenith, mid, low sky |
| skyHaze | #ff9a5a | #c88ad8 | #8fd8c0 | low band under the moon, pale patch behind heads |
| moon / moonHalo | #fff0c8 / #ffd8a0 | #fff4d8 / #e0d0f0 | #eaffe0 / #b0f0d0 | disc; halo rings alpha .05 / .04 / .035 |
| hill / hillFar / farTree | #5a2a7a / #7a3a8a / #3a1f5a | #33256e / #4a3388 / #241c5a | #0c3a50 / #14505e / #08303e | planalto bands, far roof |
| baobab / leaf | #6a3a5a / #3a3a5a | #3e2a66 / #23305a | #12324a / #0a3a40 | the tree |
| millet / milletHead | #6a4a5a / #f0b060 | #3f3a6a / #d8b080 | #10404a / #9ad0a8 | stalks / pale panicles |
| yard / yardShadow / path | #b8503a / #6a2a4a / #c87a5a | #7a3a78 / #44255e / #9a6a9a | #1f4a62 / #102a44 / #3a6a7a | swept laterite, moonlit |
| yardLit | #f08a3a | #d8703a | #b05a4a | earth in the fire pool (stays warm) |
| mud / mudLit | #c86a4a / #ffa060 | #9a5078 / #f08a50 | #2a5070 / #d07a5a | outer daub wall, its fire side |
| thatch / thatchU | #d8904a / #5a2a3a | #a8706a / #3a2048 | #3a5a62 / #0c1c30 | cone / eave underside |
| fence / fenceLit | #8a5040 / #e09050 | #6a4060 / #c07a50 | #1c3a50 / #9a6a50 | sticks, gateposts |
| door / wood | #9a5a3a / #a8603a | #7a4a5a / #80484a | #24405a / #284058 | planks, bar, stools, pestle |
| iwall (4 stops) | #ffb44a | #f0902f | half #b84a7a, threat #3a4a9a | inside wall (firelit at calm) |
| iwallLit (4) | #ffd070 | #ffc050 | #ffa860, #e8a060 | wall in the hearth pool |
| iwallS (4) | #c0503a | #a8404a | #6a2a7a, #1e2a66 | wall shade, soot |
| roofIn / rafter (4) | #5a2a2a / #8a4a2a | #4a2438 / #6a3a3a | #2a1a48, #0e1638 / #3a2a50, #142040 | sooty underside |
| floorIn (4) | #d8703a | #c0603a | #8a3a6a, #2a3a78 | packed earth inside |
| kaolin / ochre | #fff0d8 / #e0502a | #f4e8e0 / #c8402f | #b8e0d8 / #7a3a6a | wall band, pot dots |
| pot / gourd / basket / stone | #c06a3a / #f0b050 / #e0a050 / #8a6a7a | #9a4a4a / #d8a060 / #b88060 / #6a5a7a | #2a4a5a / #7aa08a / #4a6a6a / #2a4a5a | props |
| smoke | #b08090 | #8a7aa8 | #4a7a80 | wisps, alpha .25-.4 |
| e: fire / fireHot / fireCore / ember / spark | #ff6a1f / #ffb41f / #fff2a0 / #e0402a / #ffd060 | (constant) | | flames (fire() reads flame = fireHot, flameCore = fireCore, ember) |
| e: firePool / moonPool | #ffa030 / #b8c8ff | (constant) | | painted pools: fire alpha .10/.13/.18, moon .06/.09 |
| e: crack / crackWarm | #e8f0ff / #ffb050 | (constant) | | moon slivers through door + wall cracks; firelight leaking OUT onto his face (27, 29) |
| vig | #120c30 | | | vignette max .15 |

**Painted light (lightBlobs / discs, screen blend, no smooth glow):** fire pool = 3 nested hand-cut discs r 640/400/220
px at k 3 (scale by k / 3), squash .45 on the ground, its warm side on every face that turns to it; moon = disc + 3 halo
rings + a cold moonPool on the ground and a 3-4 px rim on hair and shoulders facing south; door-crack light = hard
1-3 px lines (inside: cold, falling across floor and faces as a fan from the crack; outside in 27/29: a warm sliver
across his eye). Light follows its cause: a fire off frame still lights the faces on its side.
**Light timeline** (`lightTimeline`, one table, by posted time; shot numbers in brackets): yardFire 1.0 (1-5) -> 0.4
by the end of 7 -> off at 9; night 3 embers 0.25 (14-24); hearth 0.9 (10-13), 0.5 (25-30); moon 0.8 (1-9) / 1.0
(14-30, el 40°); crack 0.4 (10-13), 1.0 (25-30); crackWarm 0.6 (27, 29, 30 rim only). Moon direction: night 1 az 105°
el 26°, night 3 az 100° el 40°; disc R = 70 px x F / 1100 (clamp 60-140).
**Night luminance (paper 4):** mean 22 %+, 25-40 % in the first 8 s (shots 1-5 sit at 30-38 % on the fire), near-black
<= 30 % of pixels. Targets per state: FIRE1 30-38 %, MOON1 24-30 %, HEARTH 30-36 %, MOON3 24-30 %, DOOR 24-30 %, CRACK
22-28 % (the plank mask in crack views is firelit wood with grain and patches, never a black frame). Dark threat on a
pale patch: hair against the yardLit pool (1), the skyHaze / moonlit millet band (8, 30), the lit wall band (11).
**Nothing brighter than the subject:** fire core off frame or <= 60 px in face shots; the moon disc only in wides
(7, 14) and never next to a face; the moon's halo is the bright thing behind a head only when that head is the subject.

| # | set | view | light state | threat |
|---|---|---|---|---|
| 1 | S1 | Y-BEHIND (push F 1500->1750) | FIRE1 | 0.15 |
| 2 | S1 | Y-FACE | FIRE1 | 0.2 |
| 3 | S1 | Y-GIRL | FIRE1 | -0.1 -> 0.2 (hair slides) |
| 4 | S1 | Y-DOOR | FIRE1 | 0.2 |
| 5 | S1 | Y-INSERT | FIRE1 | -0.4 |
| 6 | S1 | Y-TWO | FIRE1, fire sinks | 0.1 |
| 7 | S1 | Y-LOW | FIRE1 low 0.4 | 0.4 |
| 8 | S3 | G-BACK | MOON1 | 0.8 |
| 9 | S3 | G-OUT | MOON1 | 0.5 |
| 10 | S2 | R-WIDE | HEARTH | 0.0 |
| 11 | S2 | R-WALL (fire still) | HEARTH | 0.75 |
| 12 | S2 | R-GRAN | HEARTH | 0.5 |
| 13 | S2 | R-GRAN -> R-GRIND -> R-WIDE | HEARTH | 0.2 -> 0.85 over 0.8 s |
| 14 | S1 | Y-BETWEEN | MOON3 | 0.4 |
| 15, 18 | S1 | Y-FACE3 | MOON3 | 0.45 / 0.7 |
| 16 | S1 | Y-HANDS | MOON3 | 0.4 |
| 17 | S1 | Y-GIRL3 | MOON3 | 0.4 |
| 19 | S1 | Y-BEADS | MOON3 | 0.5 |
| 20 | S1 | Y-BETWEEN (push in on him) | MOON3 | 0.8 |
| 21, 22 | S1 | Y-BEHIND3 (push F 1250->2000; 22 shake) | MOON3 | 0.9 / 1.0 |
| 23 | S1 | Y-RUN | MOON3 | 1.0 |
| 24 | S1 | Y-DOOR | MOON3 | 0.9 |
| 25 | S2 | R-DOOR | DOOR | 0.9 |
| 26 | S2 | R-DOOR (closer, F 1700) | DOOR | 0.6 |
| 27 | S2 | R-CRACKFACE | CRACK | 0.8 |
| 28 | S2 | R-BAR | DOOR | 0.85 |
| 29 | S2/S1 | R-CRACKWIDE | CRACK | 0.7 |
| 30 | S2/S3 | R-CRACKTELE (last shot) | CRACK | 0.9 |

## 3. Camera views (named; the shot spec cites these). C = [x, y, h] cm, yaw/pitch deg, F px, cx 540

Screen points below were computed with the Adze `camera()` on this plan (people at the plan spots of section 1);
a builder may tune a view by ±10 % and logs the final numbers. Push / drift = lerp C, yaw, pitch, F (`viewAt(t, beats)`).
| view | C / yaw / pitch / F / cy | left | centre | right | subject k (px/cm), depth |
|---|---|---|---|---|---|
| **Y-BEHIND (frame 0)** | [18,418,200] / 92 / 16 / 1500 / 900 | fire off frame (its pool on her left cheek, smoke drifting left) | his hair fills y 1150-1920 (head 570,1316); the seated girl's face above it (654,970); behind her the lusona, fence, gap (533,505), millet; moon above frame | stool 2, fence arc | hair 25.5 @ 58 cm; girl 5.9 @ 256 |
| Y-FACE | [-10,650,150] / -88 / -2 / 1900 / 900 | pot cluster | his face (736,776); the door behind (518, 898-1654), the sister in it (517,1163) | hen basket, wall curve | 10.5 @ 181; door 4.5 |
| Y-GIRL | [15,500,150] / 90 / 22 / 1500 (his eye line down to her) | fire pool | girl seated, face ~320 px wide | lusona, fence | tune to 9 @ ~170 |
| Y-DOOR | [70,540,115] / -95 / 0 / 2300 / 960 | doorway (309-336), sister half behind the post (332,1029) | daub wall, kaolin band | hen basket | 6.9 @ 331 |
| Y-INSERT | [60,500,70] / 70 / 35 / 1400 | stones, ash | honey gourd >= 220 px, his hands | fire edge | ~12 |
| Y-TWO | [430,545,120] / 180 / 3 / 1500 / 1000 | girl seated (352) | fire (470,1432) | him (813, head 746) | 3.6 @ 411; baobab behind left |
| Y-LOW | [230,300,55] / 102 / -7 / 1100 / 1150 | baobab | fire (748,1449), gap (660,1331), moon above the gap | girl waving (972) | gap 1.5 @ 720 |
| G-BACK | [12,1070,172] / -92 / 6 / 1450 / 980 | back of his head (383,574), one eye | yard: girl turning to the fire (513,1018), door + sister far (570,941) | fire (878,1308) | 17 @ 85; sister 1.7 |
| G-OUT | [0,1260,150] / -90 / 0 / 2000 / 900 | gatepost, millet at the side | the girl in the gap (539,700), footprints at her feet, house far behind (539,1191) | gatepost, millet at the side | 8 @ 250 |
| Y-BETWEEN | [-40,640,150] / -95 / 0 / 1700 | girl's shoulder (frame edge) | him (0,380) with the dark door right behind | sister's shoulder | tune ~6.5 |
| Y-FACE3 | [10,580,160] / -90 / -1 / 2100 / 900 | - | his face (435,885), the dark door behind his head | - | 10.5 @ 200 |
| Y-HANDS | [-10,520,110] / 0 / 10 / 1800 (side) | sister's mitten | the two hands | girl's wrap | tune hands >= 150 px |
| Y-GIRL3 | [0,400,150] / 90 / 0 / 2200 | - | the girl standing, chin up; gap + moon halo behind | sister | tune ~14 |
| Y-BEADS | [30,420,20] / -90 / 8 / 1100 | - | his heels (0,380), beads rolling to the door sill | - | beads 70 px+ |
| Y-BEHIND3 | [-8,240,215] / 91 / 26 / 1250 -> 2000 / 640 | sister (323,514) | hyena face (451,502), beads below (471,1734) | girl (594,317) | 8.5 -> 13.6 @ 147 |
| Y-RUN | [-380,430,120] / 0 / 2 / 1300 (looking E) | door | him (0,380), feet planted | girls run right -> left past him | ~3.2 |
| R-WIDE | [-30,200,125] / -75 / 5 / 1100 / 960 | girl at the grinding stone | hearth (fire low centre) | him on the stool against the wall (head ~880 y) | ~3.1 @ 350 |
| R-WALL | [50,-10,140] / -50 / -3 / 2000 / 960 | the girl's hand enters | his head against the wall (529,1284), the band behind | wall curve | 14.6 @ 136 |
| R-GRAN / R-GRIND | [40,30,110] -> granny (-70,-30) F 2000; [20,-60,90] / -90 / 20 / 1600 | | granny's hands + spindle; the girl's stone stops | | tune face 30 % width |
| R-DOOR | [0,20,120] / 90 / 0 / 1300 / 960 | hen basket | the door (540, 681-1702), bar (540,1135), three backs | water pot | 6.2 @ 210 |
| R-BAR | same C, F 2600 | | bar + the two hands | | ~13 |
| R-CRACKFACE | [0,226,150] / 90 / 0 / 900 | plank (firelit) | slit 260 px: his face at (0,262), one eye centred | plank | 25 @ 36 |
| R-CRACKWIDE | [0,226,150] / 90 / 0 / 2400 / 900 | plank | slit 380 px: he turns at the door, walks to the gap (feet 540,1303) | plank | 23 -> 3.1 |
| **R-CRACKTELE (last)** | [0,226,150] / 90 / 0 / 13000 / 1380 | plank | slit 460 px: him at the gap, back of head = hyena face (540,758), pale millet band + skyHaze behind the head | plank | 16.8 @ 774 (head 430 px) |
Crack views: the planks are a SCREEN mask (two ragged plank shapes with splinters, grain, 2-3 tone patches, firelit warm
from the room behind the camera), drawn last before the light; the world through the slit is the normal 3D render.

## 4. Builder split (one builder per file; Sonnet; ~2 h of the 3-4 h budget, A first, then B, C, D in parallel)

| builder | file(s) | builds | logs (in its return + the file header) |
|---|---|---|---|
| A (30 min) | `tools/svg2d/lib/legend-kishi-look.mjs`, `legend-kishi-world.mjs` | look: makeLook + the section 2 table + derived T/L keys + STATE {FIRE1 .15, MOON1 .6, HEARTH 0, MOON3 .4, DOOR .8, CRACK .8}; world: PLAN constants of section 1, ground h(y), `camera()` copy, VIEWS of section 3, `viewAt(t, beats)`, moon direction | a swatch strip at threat -1/0/.5/1; VIEWS table with the projected anchors |
| D (45 min) | `legend-kishi-props.mjs` | `prop(kind, x, y, k, st, t)` Adze-style: stool, stool2, threeStones, blackPot, honeyGourd, henBasket (+hens, head yaw param), mortar, pestle, pot / smallPot (copied), broom (copied), gourdHang, milletBundle, grindStone, winnow, spindle, bar, beads (state worn-on-ground / rolling u 0..1), lusona, footprints, herbBundle | per kind: origin, size cm, hold points (gripTarget-ready), states; a prop sheet at k 4 and 12 |
| B (60 min) | `legend-kishi-yard.mjs` | S1 + S3: `yard(c, t, { view, night 1|3, fire, beadsU, door, footprints })` -> { back, mid, front, light, at, cam, k }: sky (Mexico copy), hills, baobab, millet, path, fence + gap, house outside, yard props via D | `design/anchors-yard.json`: per view the anchors people stand on (girlStool, him1, him3, girl3, sis3, gap, doorway, fireSide, beadsEnd) {x, y, kcm, khh = 25.5 kcm}; mean luminance + near-black % per view |
| C (60 min) | `legend-kishi-room.mjs` | S2: `room(c, t, { view, fire, bar "lean"|"across", crack, still, crackMask })` -> same return; round wall, rafters, door from inside + cracks, props via D, the crack mask for the 3 crack views (the outside through the slit = B's `yard()` with the same camera) | `design/anchors-room.json`: kStool, girlKneel, granny, doorBack x3, barHands, crackEye; luminance per view |
Every builder: resetIds per frame, hash seeds only, no Math.random / clock, colours only from `LK.M`, ink via `LK.ink`,
no blur on layers, no grass row in front; a contact sheet of its views at threat 0 and 0.8 before hand-back.
Draw order per frame: `S.back` -> people / creature (at `S.at.*`, k = 25.5 * kcm) -> `S.mid`-front props -> `S.front`
-> `S.light` (screen) -> `LK.grade()` -> `LK.vignette()` -> `LK.grain(seed)`.

## Open items for the director
1. Hens (shot 4 hen under the sister's arm, the basket): animals are "real"; Fable's brief does not list them. Proposed:
   props builder D draws them (3 sitting hens + one carried hen, head yaw toward a target). Confirm or give to Fable.
2. Moon placement is a direction: in R-CRACKTELE the head sits on the pale millet band + skyHaze, not on the disc;
   if Jonny wants the disc behind the head in the last shot, a logged cheat moves the moon to az 90, el 3.
3. Shot 27 (his face at the crack) needs him close to the door at eye 155 (no stoop action needed: the crack is at
   118-162). Fable/ACTIONS: confirm a lean-in exists, else he stands still and the camera pushes.

## Director answers (10 Dec 2026)
1. Hens: builder D draws them (3 sitting hens + one carried hen, head yaw toward a target), real hens, simple.
2. Moon: keep it where it is; the head sits on the pale millet band in R-CRACKTELE. No cheat.
3. Shot 27: no lean-in action; he stands still at the door and the camera pushes in.
