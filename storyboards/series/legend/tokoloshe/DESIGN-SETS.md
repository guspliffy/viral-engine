# The Tokoloshe: SETS, PROPS, LIGHT (Opus, 4 Dec 2026; story = STORY.md v2, 36 shots)
Units: 1 u = 1 cm (girl 138, gogo 152 stooped, creature hump 44 / 110 long with the tail). Frame 1080x1920.
Look = Sol round 2 (ref/tokoloshe-look-1..4-*-r2.jpg) + round-1 nest (ref/tokoloshe-look-5-nest.jpg); colours = Sol only.
§n = section n of SOL-BUILD-PROMPTS-R2.md (§5n = round-1 SOL-BUILD-PROMPTS.md §5, the nest, still valid). `look-k (x0,y0)-(x1,y1)`
= colour sampled from that box of ref/tokoloshe-look-k-*.jpg (941x1672 px), median unless noted. Sol coordinates are 1080x1920.
Framing scales (px per u at the subject plane): **W** 2.8 room wide · **M** 4.8 bed side (Sol look-4: rail 936 px = 195 u)
· **F** 14 floor prints · **C** 19 bed-leg / under-bed close · **X** 25 hands, mouth · **H** 36 hero head plane · **N** 48 the stone.
Sets are FLAT screen-space paintings, one per view (section 3), never a projected 3D room (Changeling lesson).
Build pattern: legend-adze-look.mjs MOODS + grade(); a key name below is the LK.M key (T1).

## 0. Palette (from Sol) — base / tone / line or extra
| LK key | hex | from |
|---|---|---|
| ink (all outlines, 3 px enclosed / 2 px creases) | #15152B | shared |
| vig (vignette .15 at the edge) / grain .04 | #15132E | shared |
| wall~ inside plaster, night | #72374D / #4E2B53 | §2 (hero #66384F / #4C2B49, look-4 #733951 / #502A4E = same wall, graded) |
| wallWarm (plaster in the lamp pool) | #D05824 | look-2 (250,420)-(300,500) |
| wallMoon (plaster where moon falls; also hut outside, lit) | #3E4498 | look-4 (100,680)-(260,700) |
| band~ painted wall band: chevrons, dotted rings | #F59235 dots on wall tone #4E2B53 | look-2 (0,180)-(941,300) hue-filtered; §2 "2 dotted rings" |
| thatch~ inside (75 strokes, ribs in thatchT) | #AF663D / #814430 | §2 (look-4 #B8763D / #7E4538) |
| thatchOut~ (outside, under moon) | #956044 / #63394A | §3 |
| earth~ swept dung floor, night | #282C63 / #22204D | §2 (hero #302C5C / #232248) |
| underBed~ the dark under a bed | #15162D / #101322 | §2 |
| moon (hard-edged floor/wall slash) | #416AB8 at .57 (frame 0) · .35 elsewhere | §2; §3 #496BBB .35; §4 #4B70B9 .34 |
| moonCut (crispest edge: claws, wet rims, stone) | #B8DFFF | §2 |
| moonDisc~ (47 px radius in a window) | #B3D3DA / #8FADB9 | §3 |
| puddle~ / wet trail | #365587 / #263564; trail #36578D / #283C71 | §3; §2 |
| prints~ + broken rim | #2F4F7E / #222D58, rim #6487AE | §1 |
| bead (drips) | #678AB2 / #9AB2C6 | §2 |
| brick~ + top + moonlit plane | #A54B4C / #793143, top #BC655C, moon #73517E / #58416A | §2 (12 pits of 3 px per face) |
| ironG~ girl's bed | #373D75 / #252954 | §2 |
| ironO~ gogo's bed + finials | #414372 / #2A2A51; finial #E98D20 | §4; look-4 (120,1040)-(660,1120) gold |
| mattress~ girl + indigo dots | #DFC49E / #98839C, dots #2C3270 | §2; look-2 (560,840)-(900,900) |
| blanketG~ girl: burgundy over navy, gold dots/diamonds | #9E394F / #6E294C, navy #30285F, gold #F07E0C | §2; look-2 (200,660)-(400,840) |
| blanketO~ gogo: dotted diamonds, ochre hem tassels | #352D6A / #26234E, gold #E98D20, tassel #B4682E | §4; look-3 (640,680)-(940,750) |
| pillowO~ gogo + red seam dots | #E7BD85 / #B78F75, dots #9E3252 | §4; look-2 (455,735)-(545,830) red |
| mat~ grass mat + raspberry bands | #BD8044 / #915232, bands #9E3252 | §2 (look-4 #C38A48 / #8E5037) |
| window~ shutter teal (3 boards + Z brace per leaf) | #2B8891 / #1F596E | §4 (hero #267687 / #1A485F) |
| door~ plank door teal | #377F7D / #256064 | §5n |
| cupboard~ teal, 7 boards, 12 rivets | #277486 / #1D536A | §2 |
| crate~ (lamp stand), top board | #A57045 / #4D605C; top #B46B40 / #82473B | §4; §2 shelf |
| lampIron~ / glass~ / flame~ | #48293A / #2B2038; #F2A438 / #CC6A35; #FFE293 / #FFBC48 | §2 (close: §3 glass #E2A23A / #AF6833, flame #FFF1AE) |
| lampPool (one blurred screen ellipse) | #F8A33D .32 blur 26 | §2 (§3 #EF9836 .34 b28; §4 #F29336 .34 b32) |
| amberRim (lamp side rims, 3-8 px) | #E9A43E / #BD722F | §3 |
| cobs (seed maize hung from a rafter) | #DC8D42 | look-4 (620,280)-(720,520) |
| woven~ basket, plate, grass stand | = mat~ #BD8044 / #915232 + dots #F59235 | §2 basket; §4 plate |
| beadHang (wall hanging, 7 px dots) | #F59235, #9E3252, #F3ECDA, #2C3270 | look-2 samples above + (455,735)-(545,830) white |
| enamel~ bucket + ladle (NOT in Sol: mapped) | body = mattress #DFC49E / #98839C, rim/base = ironG #373D75, chips = ink | mapped from §2 |
| stone~ night / glint | #4A567C / #363950, glint #A1BED6 18x4 px | §4 |
| stoneM~ morning / cap / glint / runoff | #424760 / #292D45, cap #788BAD / #57698E, glint #D1E9EB, runoff #6A87B6 / #465D8D | §5n |
| nest: hollow / rim / reeds x3 / weed | #29283B / #1E2232; #58453D / #3C3339; #777A3F / #4C5537, #9C8C50 / #655C41, #7C5F42 / #514136; #6F783E / #474F34 | §5n |
| MORNING room: earth / wall / mat / bed rail | #62475A / #4E3C53; #805465 / #603E55; #AC7C46 / #7D563B; #3E3C61 / #2D2A4B | §5n |
| MORNING door opening / sun patch / far trees | #D8BD82 / #9FAD73; #D9AE6C .44; trees #90A678 | §5n; look-5 (560,560)-(640,600) q20 |
| broom handle / bristles | #AB773D / #76503A; #C59A55 / #8D6B43 | §5n |
| sky~ night (high / low) | #141D58 / #171B58 | look-3 (320,330)-(400,370) / (340,500)-(430,540) |
| cloud cut | #182363 | look-3 (300,420)-(400,440) |
| bush / far trees (silhouettes) | #121238 / #171D4D | look-3 (300,540)-(360,580); look-4 (100,600)-(180,650) |
| reeds night (river) | nest reeds graded cold + moonCut tips | §5n + §2 |
| river water | = puddle~ #365587 / #263564 + moonCut glints | §3 |
| PEOPLE girl skin / warm / foot moon edge | #9B5335 / #723927, warm #B97746; foot #8F492F / #6D342B, edge #B07870 | §4; §2 |
| girl hair / dress / pocket / dots / stitches | #21182D / #31223B; #F0CC92 / #BFA181; #323255 / #24213D; #F3ECDA; #9E3252 | §2; dots + stitches look-2 (455,735)-(545,830) |
| gogo skin / hand warm / temple grey | #925033 / #6C342B; #B5734B; #BCB4A7 / #8D8797 | §4 |
| gogo nightdress / lit edge / doek / pin | #A95263 / #79394E; #BF6B73; #36325E / #24213E; pin #F3C7AE | §4; §5n; look-4 (700,820)-(800,880) |
| gogo morning waist cloth (NOT in Sol: mapped) | = mat look-4 #C38A48 / #8E5037 | mapped (DESIGN-PEOPLE asked ochre) |
| CREATURE slate / far limbs / bruise | #79798E / #53536E; #53536E / #36364F; #49345F | shared; §1 |
| frame-0 arm slate / web | #888FA9 / #565673; #865F80 / #614668 | §2 |
| pelt / web / claws | #211A36 / #352745; #976C87 / #694760; #181527 / #34304D | shared |
| gums / teeth / gape | #251A31; #DDC49B / #A98C69; #141329 / #261B32 | shared; §1 |
| eye / pupil / socket | #CFC2A0 / #131323 / #242036 | shared |
| gills / hinge membrane / hero shade wedge | #976479 / #684661; #9A573B / #66415B; #41425E | §3; §4; §3 |
| flank patch / reed / weed | #9C6575 / #623D59; #B68B58 / #78543F; #42492F / #2A342B | §1 |

Gaps sampled (above, with box): wallWarm, wallMoon, band dots, finial gold, mattress dots, blanket gold, tassel, red, white, cobs, pin,
far trees, sky, cloud, bush. Mapped (no Sol object): enamel bucket, gogo's waist cloth. Fable's DESIGN-PEOPLE / CREATURE-BRIEF hex
are NOT used where Sol gives one (e.g. gills are Sol's mauve #976479, not the brief's red #6a1c28).

## 1a. The house: one round thatched room at night
**Plan** (inside a circle Ø380 u, centre (190,190); x from the W tangent, y from the N tangent; real compass, KZN: the moon is in the N sky):
```
                    N   WINDOW x140-200 on the N wall (sill 105, top 165), two shutter leaves swing IN
    CUPBOARD x40-130, y40-80 (h 110: basket + lidded pot on top)
 W  GIRL'S BED x30-120, y95-285        GAP x120-225 (105 u)          GOGO'S BED x225-325, y95-290        E
    head N, foot S; mattress top 84    MAT x130-215, y100-285        head S, foot N; mattress top 96
    bead hanging on the W wall @130    (the moon lands at y225-354)  woven plate + 5 cobs on the SE wall @150
    LOW CORNER = her SE leg (120,285)                                PULLED LEG = its NW leg (225,95)
                 CRATE + LAMP x145-190, y315-355 (crate 60 high, flame at 80)
    S                                 DOOR x220-290 (SSE, 70x170, opens in)   BUCKET (295,325) Ø30 + ladle
```
- **Height:** mud wall 175 u, an 8 u eave gap between the wall top and the thatch (moon leaks through it in 1-5), thatch
  cone to the apex at 400 u (50° pitch), 16 radial poles, 2 tie rings (Sol's "2 dotted rings"), painted band 150-170 u.
- **Beds (spec numbers win over Sol's model px):** bricks stand ON EDGE, 22 long x 10.5 high x 7.5 deep, two under every leg
  (21 u). Girl: iron leg to the rail top 45, springs 4, mattress 14 -> **top 84** (head rail 124, foot rail 104). Her blanket
  hem hangs to **76**. Gogo: leg 51, springs 4, mattress 20 -> **top 96** (head rail 140, foot rail 115, gold finials), hem
  tucked to **88**. Creature reach 62 on its toes, 72 with the hop: one hand short of 84, two of 96.
- **Gogo's bed is LEVEL** on its bricks (0°) in every shot before 22. Brick 1 out (22): NW foot corner -10.5 -> 3° in side
  view (= Sol look-4's dip). Brick 2 out (24): the leg shoe on the floor, corner -21 -> **6°**, hem at that corner 67 (reach
  72: it climbs the cloth, 25). Never a ramp before 22; never a second dropped corner.
- **Girl's low corner (6):** she slides the lower brick of the SE leg out; that corner sits at **73.5**, hem 65.5 (it climbs
  the cloth, 11). Shot 30 puts it back: level again.
- **Distances:** gap 105 u (≤ 110, her leap 19 from her low corner to gogo's bed). Low corner -> window 300 u (shot 6 is two
  framings: brick, then window). Gogo's bed (its hand, ~(255,170)) -> window 190-220 u (the leap out, 29). Low corner ->
  bucket 190 u: 9 prints at stride 22 (8), 6 at 34 (10); the prints run E along y 290-310 between gogo's head end and the crate.
- **One line through the room:** cold window N (the open slot of moon) -> the mat in the gap -> her low corner and the lamp
  crate at the S end of the gap -> the bucket by the door. Everything the creature does happens in the S half of the gap
  (prints, bucket, kick, hero, stone) or at gogo's bed foot under the window (bricks, climb, leap out).
- **Details of love (normal loving rural home):** (1) gogo's folded spectacles and a tin mug on the crate beside the lamp;
  (2) the girl's small black school shoes side by side at the W side of her bed foot, toes to the wall; (3) a darned square
  on the girl's blanket in gogo's indigo dot cloth (the same bolt as her pocket and gogo's doek). Plus Sol's bead wall hanging,
  the woven plate, the 5 seed-maize cobs on a rafter cord, the painted chevron band and dotted rings.
- **Walls:** finger-smoothed plaster (20-30 curved strokes per visible wall in wall~ tones), 2 hairline cracks, never a mark
  behind a face. Floor: polished dung-and-earth, 4 angular seams, a few swept arcs.

## 1b. Light states (LK.STATE default threat; a shot may override from the shot spec's tension curve)
| state | key you can point at | pool / slash | default | shots |
|---|---|---|---|---|
| NIGHT | lamp turned low on the crate (flame 4 u), shutter SHUT: moon only as thin bars through 2 plank gaps + the eave gap | lampPool .26; moon bars 4-6 u wide .35 | 0.2 (frame 0: .45) | 1-5 |
| MOON | the open window: one hard slot of moon down the gap (lands y225-354, on the mat end, the low corner, the crate) + the low lamp | moon .35-.57 hard edge; lampPool .26 | 0.3 (shot 6: 0) | 6-12 |
| LAMP | wick turned up (flame 9 u), amber left / moon right | lampPool .32-.36 blur 26-32; amberRim on wet edges | -0.2 | 13-21, 27 |
| DARK | same lamp + moon, the room drained: walls toward underBed, only eyes, teeth, claws, stone glint and moonCut bright | as LAMP, lampPool .30 | 0.85 (25-26: 1) | 22-26 |
| YARD | outside: moon + sky, the lit window the one warm square | window glow only | 0.3 | 28 |
| RELIEF | lamp full, gogo awake: warm wins | lampPool .38 | -0.6 | 30-31 |
| MORNING | sun through the open SSE door (sun patch .44), shutter shut with 2 gold plank lines; the lamp still burns low (they kept it on) | sun patch, lampPool .2 | -0.3 | 32-34 |
| NEST | the stone close: cold wet glint wins over the morning | sun patch .3 | 0.4 (36: .5) | 35-36 |
The lamp never goes out. **Frame 0:** lamp at NIGHT low wick: flame 18x30 px #FFBC48 with a 6 px #FFE293 core, glass mostly
#CC6A35, pool .26; measured mean L of the lamp box < mean L of the hand box; the claw moonCut #B8DFFF is the brightest mark.
Luminance (guide A8): mean ≥ 22 %, near-black ≤ 30 % in every cell; the under-bed black is broken by the moon slash, the
wet trail and the mat (Sol look-2), never a field of black.

## 1c. The yard and the river reeds (28; seen through the window in 6, 23, 29)
N of the hut: swept earth 12 m (moon-lit #416AB8 over earth~ with broom arcs), then a footpath down to a reed bed and the
river 40 m off. **YARD view (28):** camera outside, low (h .6 m) against the N wall E of the window, looking N-NW: the lit
window at the LEFT edge (amber square, one shutter leaf open, the brick on the sill, her arm just finishing inside), the
hut's curved plaster in wallMoon with thatchOut eaves at the top-left; the moon (moonDisc, radius 47 px) high right of
centre with 3 cloud cuts; the stone (M size 34 px + a 6 px moonCut glint and 3 drops) on a long arc from the window over
the yard to the reeds at the back right. Horizon at 62 % height: bush and far-tree silhouettes (#121238 / #171D4D), the reed
bed as 120+ single blades (blades()) with moonCut tips, a strip of black river with 6-10 broken moonCut glints. Love: a
washing line with gogo's indigo dot cloth, a tin bath on a nail on the hut wall, a small aloe by the path. Through the
window from inside (6, 23, 29): sky~, moonDisc, bush silhouette, 3 reed tips at the sill line; never a lit yard there.

## 1d. Morning (32-36): the nest under her bed
Same room by day (MORNING keys, §5n): door open SSE, a warm sun patch across the floor toward her bed foot, the lamp still
burning low on the crate, the shutter shut. The nest lies under the girl's bed at its foot end (x40-110, y200-280):
an irregular flattened ring 70 x 45 u, a body-shaped hollow 55 x 25 (shoulder scoop, arched spine, a tail cut), umber clay
rim, 36 reed strips + 8 weed blades + 12 mud clumps, 9 beads; the stone (7 x 5.5 u) in the hollow with its runoff ribbon to a
puddle, 7 satellite drops. The bricks under her SE leg are back (two). Gogo's broom (Sol nest: handled, 110 u + 35 u
bristles) — see open question 1.

## 2. Props: real size (u) and px per framing
| prop | real | W 2.8 | M 4.8 | C 19 | X 25 | notes |
|---|---|---|---|---|---|---|
| brick (on edge) | 22 x 10.5 x 7.5 | 62x29 | 106x50 | 418x200 | — | 12 pits; loose bricks lie flat on the floor |
| girl's bed | 190 x 90, top 84 | 532 x 235 | 912 x 403 | crop | — | low corner 73.5 |
| gogo's bed | 195 x 100, top 96 | 546 x 269 | 936 x 461 | crop | — | 3° / 6° tips only |
| paraffin hurricane lamp | 32 h, glass 12 w, flame 4-9 | 90 / 11-25 | 154 / 19-43 | 608 | — | wick wheel at 66 u |
| crate (lamp stand) | 45 x 35 x 60 h | 126x168 | 216x288 | crop | — | spectacles + tin mug on top |
| enamel bucket + ladle | Ø30 x 28; ladle bowl 9, handle 30 | 84x78 | 144x134 | 570x532; ladle 171/570 | — | stream ends 38 u above the floor (9) |
| river stone | 7 x 5.5 x 4 | — | 34x26 | 133x105 | 175x138 | N 48: 336x264 (35-36); 27 needs ≥ 70 px: C or closer |
| window opening / leaf | 60 x 60 / 30 x 60 | 168 | 288 | 1140 | — | brick on the sill (6) |
| door | 70 x 170 | 196x476 | 336x816 | — | — | open in the morning only |
| grass mat | 85 x 185 | 238 x 518 | 408 x 888 | weave | — | 65 reeds, 2 dotted rows, 2 raspberry bands |
| cupboard | 90 x 40 x 110 | 252x308 | 432x528 | — | — | basket + lidded pot (8 dark diamonds) |
| woven plate / cobs | Ø40 / 5 x 18 each | 112 / 14x50 | 192 / 24x86 | — | — | on the SE wall above gogo's head |
| nest | 70 x 45, hollow 55 x 25 | — | 336x216 | 1330 (crop) | — | Sol nest ≈ 15 px/u at the nest |
| broom | handle 110, bristles 35 | 308/98 | 528/168 | — | — | gogo, 32-33 |
| wet print | 11 x 9, stride 22 / 34 | — | 53 | F 14: 154x126 | — | 2-3 drip dots each; never a child's foot |
| blanket dent | 30 x 22, 5-6 deep | — | 144 | BEDTOP near 10-12: 300-360 | — | dark wet patch 15 % darker, spreads |

## 3. Views (flat paintings; each lists its shots; creature sizes from CREATURE-BRIEF v2 checked)
| view | camera / composition | scale | shots |
|---|---|---|---|
| FRAME0 | Sol look-2: low in the gap looking W at her bed: foot end left-centre, head right, lamp + crate high LEFT, cupboard right, moon slash from the right, mat bottom right | bed 9.3, near arm X 21 | 1 |
| UNDER | floor level into the dark under her bed from the gap: mattress edge + hanging foot at the top, two brick stacks at the sides, eyes deep (socket 80 px+, disc 40 px+, 300 px+ apart) | near C 19-22 | 2, 7 (low corner, moon), 8a (prints come out), 18 (stone, her arm down, claws) |
| LEGS | side of her foot-end SE leg on its bricks, floor y 1800, mattress edge y ≈ 204 | C 19 | 3 (slap: hand 190 px+), 6a (brick out, thump), 30b (brick back, rises level) |
| MOUTH | macro, under-bed dark + moon rim + puddle | X 25 | 4 (hand 300 px, mouth 380 px wide, pebble 175 px) |
| WIDE | from the door (h 1.4 m) looking N-NW: her bed left, gogo's right, mat + gap centre, shut window far centre, crate + lamp near left, bucket right edge, thatch cone | W 2.8 | 5 |
| BUCKET | floor level by the door: bucket, ladle, mug-less rim, prints arriving | C 19 | 5 insert (rings), 9 (ladle pours into nothing) |
| FLOOR | low (h .25) along the floor from the gap mouth: lamp pool, moon slot, her low corner, the prints | F 14 near | 8b (turn to the bucket), 10, 14a (none lead away), 16 (thud, stone skitters, flicker: creature 480 px+) |
| BEDTOP | from her bed foot (h 1.4, by the crate) looking N along her bed: dent near, her face far at the pillow, lamp at the bottom-left edge, gogo's head near right | near 10-12, pillow 6 | 11, 12, 13, 15 |
| PILLOW | from the gap at her pillow (h 1.1) | C 12-19 | 14b (the dent inches from her face) |
| GAP | from the S end of the gap (h 1.0) looking N: her bed left, gogo's bed right, the open window at the far end centre | beds 5-6, window 3.5 | 19 (leap across), 29 (it leaps out: hook silhouette against the window, 385 px) |
| HERO | GAP at h .25, Sol look-3: lamp cropped at the LEFT edge, window centre, gogo's bed head + tassels right, puddle | H 36 head | 17 (creature 1056 px = 55 %, head 620 px wide) |
| GOGO | Sol look-4: side view of gogo's bed from the gap looking E: foot end + window upper LEFT, head + crate + lamp RIGHT | M 4.8 (crop to 6-8 for 27: creature ≥ 300 px) | 25, 27, 31 |
| GOGO-LOW | floor level in the gap behind the creature, looking up at gogo's bed side: mattress edge high, girl + gogo leaning over at the top | creature 10-11 (480 px+), bed 7 | 20 (slap), 21 (stare), 22 (brick drag), 24 (second brick, gogo's hand) |
| GOGO-X | closes on gogo's bed | X 25-30 | 23 (girl's eyes fist -> window, window behind), 25 insert (gape 520 px), 26 (claws on gogo's hand, 264 px) |
| WINDOW | the shutter window from inside (h 1.2) | C 10 | 6b (wedge, moon pours, smile), 30a (yank, slam) |
| YARD | 1c | sky / stone M | 28 |
| MORNING | FRAME0's framing by day, h .8: gogo bent sweeping under her bed | M 5-6 | 32 |
| NEST | Sol look-5: low under her bed looking SE to the open door; lamp left, girl's feet + gogo's hem | ≈ 15 at the nest | 33, 34b (push on the hollow) |
| FACE-M | girl 3/4 close, face 60 % of the width, NEST's wall + door soft behind | head 24 | 34a |
| NEST-X | the stone in the hollow | N 48 | 35, 36 |
Every dark creature shot puts its silhouette on the moon slot, the puddle, the lamp pool or wallWarm, never on underBed or
thatch (brief: "never near-black on black").

## 4. Grade per mood (tension curve, times at 1x)
0-7.6 (1-3) NIGHT .45: cold, moonCut on the claws the brightest mark, lamp an ember high-left · 7.6 (4) .6 · 11.6 (5) .1 heat,
lamp corner warm · 12.2 (6) MOON 0: cool relief, she smiles · 16-27 (7-10) MOON .3 -> .5 · 27-31 (11-12) .6 · 31.4 (13) LAMP
-.3 warm hope, sours to .3 by the second dent · 33.6-41 (14-16) .5 -> .7 · 41 (17) .8, amberRim on the hiss · 43.8-49 (18-20)
.2 hope (stone, high bed) -> .4 · 52.8 (21) .5 · 54-62 (22-26) DARK .85 -> 1 at 25-26 · 64 (27) .7 · 66 (28) YARD .3 hope ·
68.6 (29) .6 · 71 (30) .3 release · 75 (31) RELIEF -.6 · 76.6-82 (32-34) MORNING -.3 -> .1 · 85-89 (35-36) NEST .4 -> .5.

## 5. NOT
No witch, healer, summoner or ritual object anywhere: no bottles, horns, bones, skins, feathers, gourds with stoppers, herb
bundles, candles in a circle, no pot over a fire (cauldron read), no smoke. No "tribal hut" cartoon, no mockery; it is a
normal loving home (school shoes, spectacles, mug, darned blanket). No ramp bed, no tilt before 22, no second dropped corner.
No second warm source at night (one lamp; the window is cold). No moon slot before 6 except the thin bars and Sol's frame-0
slash. No lamp brighter than the hand in frame 0. No four-clawed hand (3 lobes + thumb). No hero under 55 %. No near-black
field. No lit yard through the window from inside, no splash at the river. No hex outside section 0. No lettering.

## Open questions (director)
1. Broom: Sol's nest has a long handle; DESIGN-PEOPLE asks a short handleless grass broom. This file follows Sol (approved image).
2. Shots 6 and 30 each need two framings (LEGS + WINDOW): the window is on the N wall, 300 u from her low corner, because
   Sol's frame 0 (lamp left, head right) and look-4 (window left, lamp right of gogo's head) only fit this plan.
3. Shot 28: YARD (the I10 image) is proposed; the throw itself (her arm) shows only inside the lit window.
4. Brief size conflicts resolved here: eyes in 2/7 = socket 80 px+ (disc 40 px+); full figure 480 px+ only in GOGO-LOW,
   FLOOR, HERO; GOGO at M keeps the creature ≥ 300 px by cropping.
