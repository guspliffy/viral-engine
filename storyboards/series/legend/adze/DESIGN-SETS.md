# The Adze: SETS, PROPS, LIGHT (Opus, 3 Dec 2026; story = STORY.md v3)
Units: 1 u = 1 cm (mother 165, boy 135, sister 106; Adze 330 straight, bent to 230). Frame 1080x1920.
Framing scales used below: **W** room wide 4.7 px/u (Sol shot 3) · **M** medium 9 px/u · **C** close 22 px/u · **X** macro 44 px/u (Sol frame 0).
Look = Sol's five images; colours = Sol only (Jonny 23:30 "use the colors sol uses"). §n = section n of adze-build-prompts.md;
`look-k (x0,y0)-(x1,y1)` = dominant colour of that box in adze-look-k-*.png (941x1672 px). Build pattern: legend-mexico.mjs MOODS + grade().

## 0. Palette (from Sol) — base / tone / line
| name | hex | from |
|---|---|---|
| clay wall, night | #382C77 / #2D2562 / #231B48 | §2 Room |
| clay wall, lit by chest or near light | #6E467E / #3D2F72 / #211845 | §3 Room |
| lighter patch behind the dark Adze | #2F2A6E (min) | §1 Panels |
| wall, lamp-warm patch | #DE7E2A | look-3 (790,1150)-(830,1250) |
| floor, room | #493671 / #36295D / #291C4A | §3 |
| floor, macro (frame 0, the ash close) | #694066 / #59325E / #322140 | §2 Floor |
| thatch strips over / under / line | #79504D, #512C52 / #241C47 / #17122D | §3 |
| palm-rib beams (also shelf, broom, lock box) | #8B533E / #603753 / #1D1530 | §3 |
| ochre ties, lid | #BF8740 / #795038 / #281B35 | §2 Lid |
| door, ONE colour in every shot | #23858E / #1D5A69 / #211A3E | §5 (replaces §3 #18798A) |
| shutter | #126B7D / #194957 / #1D1A43 | §2 |
| tile band ochre / turquoise / clay red | #DE9636 / #12667E / #A25A4E | look-3 (850,1060)-(920,1110), look-5 (0,750)-(100,790) |
| door-wall clay (inside, yard shot) / lintel | #985267 / #714160 / #281A3E; #80503C / #54304F / #24162F | §5 |
| coconut husk, shelf pegs | #7D4D3D / #51304B / #20152D | §1 Room accents |
| coconut meat | #D9C296 / #AC8B70 | §5 blouse |
| jar glass / chips / base | #263552 / #374357 / #181731; #9BA58D .35; #BBC055 .45 | §2 |
| mat | #B37B4C / #795047 / #241933 (far, unlit: #9D653C / #583D50 / #2B203D) | §3; §2 |
| net veil / tone / folds | #BDB2DF .26 / #8A7CB4 .18 / #CFC5E8 2 px | §3 (Sol wins over DESIGN-PEOPLE #cfd6f2) |
| water pot / small pot | #935D3A / #55324A / #20172F; #875049 / #522E50 / #241830 | §2; §3 |
| lamp unlit-side / lit close | #9C5C3C / #633345 / #211633; #C57A38 / #69354B / #27182E | §3; §4 |
| lamp flame / floor pool | #F5A638, #FFDF72 / #D27E2A | §3; look-3 (800,1300)-(900,1330) |
| palm oil (bowl, spill) | #F89917 / #DA5D22, rim #FFD146 | §4 |
| ash basket, torch fronds / ash | #C68C43 / #8F5539 / #251831; #95869C / #6D6286 / #322741 | §5 |
| green glow pools | #C6D744 (macro) · #A8C748 (room) · #A3BD45 disk | §2; §3 |
| chest / flame tongue; feeding red | #DCE94B / #93AF37 / #F8E77A; #F04E40 / #96344A / #FFD17A | §1 |
| fire / fire pool / sparks | #EF621C, #FFB519, #FFF26C / #FF9827 / #FFDA3D #E94B34 #E7EE5B #FFF27E | §4 |
| smoke crescents | #342357 / #211839 / #1D1433 | §4 |
| yard earth / lit patch / mud wall | #685778 / #59486F / #3E335E; #88945D .31; #614782 / #493967 / #322951 | §5 |
| dawn field / pre-dawn sky | #485E8C, #3D4D86 / #36428A | §5; look-5 (340,520)-(420,560) |
| palms / mango wood / leaves / fruit | #23365D, #1D2B51 / #353059, #281F48 / #1C5067, #173B57 / #7E6642 | §5; fruit look-5 (395,205)-(420,245) |
| fireflies (yard) | #CFE74B / #98AC40 .26; red state #EF5148 / #A22849 | §5; §1 |
| vignette / grain | indigo, max .17 / hash dots 1-2 px, 2 % | preamble |

## 1a. The house: one clay room at night (story v3)
**Plan** (inside 340 W-E x 300 N-S; x from the west wall, y from the north wall; real compass):
```
 N wall: shelf x20-110 @100u (calabash, folded cloth, sister's red ties)          WATER POT x305,y40 (NE corner)
 W |  MAT x5-125, y30-220 (heads N) under the NET          Adze unfolds (18):      oil bowl x315,y100; coconut x315,y120
 a |  wall.BOY(x35).SISTER(x85).HOLE(x122,y150,h35)        x140-230, y80-170       DOOR y140-220 (80x175), keyhole h95,
 l |  JAR inside the net by his hand (x45,y45)                                      hinged on the S jamb, opens inward to S
 l |  small pot x40,y250 (mat foot)                        LAMP x322,y238 on a clay foot, by the S jamb
   |                                                       BURNT PATCH / ASH x240-330, y185-290 (in front of the door, S side)
 S wall: broom + ash basket on pegs x60-110 @120 · SHUTTER x250-320 (sill 110, top 165) · tile band @125 on S and E walls
```
- **Height:** palm-rib beams W-E at y75/150/225, underside **215 u**, thatch to 260 u at the ridge. The mother clears
  the beams by 50 u; the Adze (330 u) only fits bent: hump up between two beams into the thatch at 230, head hanging
  forward at 150-175, antennae laid back along the thatch. At W floor-to-beam is 1010 px.
- **One line through the room:** keyhole (E) -> past the water pot -> bowl, coconut, low lamp by the door (shot 4, the
  boy's view from the mat looking E through the veil: pot left, door group right) -> back W to the net hole on the
  door side -> the sister. The chase runs the other way: off the mat along the N wall to behind the pot (20); the
  Adze backs into the SE corner pulling her ankle, so both slide S along the E wall (21) past the door; his foot
  hooks the N jamb (22) and his hand lands by the lamp at the S jamb (23); he smashes it on the floor between her
  and its mouth (25). Fire, sparks and ash all sit in front of the door (26-29), where the mother bursts in (30),
  sweeps (31) and opens the same door (32). The S shutter right above throws the dawn slats onto the ash.
- **Details of love:** (1) the jar inside the net holds three grass blades and a twig, its woven lid tied to the neck
  with a loop of the sister's red hair-tie cord; (2) an old square patch on the net darned in ochre thread, a hand-span
  from the new hole she has not mended; (3) a calabash dipper on the water pot's woven cover, a string of cowries on a
  peg by the door. Plus Sol's three-arc clay marks (never behind a face) and the tile band.
- **Net:** a cord loop on the middle beam (h 205), 60 u top ring, skirt tucked under the mat edges; a pale veil with
  6-8 seeded folds, never a grid, never over a face at more than .26.

## 1b. Light states in the room
| state | key you can point at | pool | shots |
|---|---|---|---|
| NIGHT-LOW | lamp turned low by the door (flame 6 u) + walls at #382C77 or lighter | #D27E2A oval 250x60 px (W) | 4, 6, 21-24 |
| GLOW | the firefly | #A8C748 screen, radius 2x halo, blur 13 | 1-3, 5, 7-9, 11-17 |
| FEED | the glow turned red | #F04E40 160 px on skin / net | 3 blink, 10, 26 |
| TRUE | the Adze's chest | #A8C748 290x105 on the floor (Sol §3), lamp far right | 18-21 |
| FIRE | the burning oil | #FF9827 screen 475x235 blur 16 (Sol §4) | 27-28 |
| SMOKE | none: #342357 smoke over #6E467E walls, sparks + one green spark | — | 29 |
| TORCH | the palm-frond torch (flame 35 u) | #FF9827 .5, 300 px, held high | 30 |
| DAWN-IN | grey slats from the S shutter (#485E8C stripes) on the ash | slats | 31 |
The lamp never goes out before 25, so "deep night" always has one warm corner. Luminance 22-40 % (25 % to 8 s),
near-black under 30 % (guide A8).

## 1c. The door from outside (shot 2)
The same door (#23858E planks, #1D5A69 braces, 10 px iron dots) in clay #614782 / #493967 (outside = the yard wall
clay), a #36428A sky strip at the top, a beam-wood lintel. Carved lock box (beam palette, 14x22 u) at 95 u, keyhole
2.5x5 u, inside #17122D. At X: keyhole 110x220 px, box 616x968 px. Love: a worn pale ring round the keyhole, a cowrie
on the box nail. The glow comes from the left at halo 300 px and stretches into the keyhole as a 30-60 px ribbon; the
planks catch #A8C748; last frame the keyhole is lit from inside.

## 1d. The yard at pre-dawn (32-34)
Camera inside behind the mother (Sol §5). Inside foreground: door-wall clay #985267, the WATER POT at left (it is N
of the door), swept burnt floor at right; NO lamp (it was smashed). Swept earth 900 u to a low mud wall (110 u, three
caps); beyond, the mango (branches overhang the top, 4 fruit) and two oil palms at 20-40 m; three flat dawn bands, no
orange. Love: a wooden fufu mortar and pestle by the wall, an upturned hen basket, a hoe on a wall cap; rake strokes.
**Fireflies at phone size** (body 1.6 cm, halo 6x): ~200 far dots 3-8 px; ~50 middle 18-44 px with a dark face notch;
**6-8 near flies = Sol's 70 px asset (body 60-80 px, halo 90-120 px)**, none bigger, none over the mother's head or the
doorway centre. Half above the wall, a quarter in the mango, a quarter over the yard; every face on the door. Two
flat discs each (#CFE74B, #98AC40 .26), no blur. 34: all switch to #EF5148 / #A22849 on one frame.

## 2. Props: real size (u) and px at W / M / C / X
| prop | real | W | M | C | X | notes |
|---|---|---|---|---|---|---|
| firefly jar + woven lid | 13x20, lid 15 | 61x108 | 117x207 | 286x506 | 570x1010 | plant (5) at C, lying in the net |
| oil bowl | 22x8 | 103x38 | 198x72 | 480x176 | — | oil #DA5D22, gloss #F89917 |
| coconut (husked) | 13x11 | 61 | 117 | 286 | — | 8: splits, meat #D9C296, dry |
| palm-oil lamp | bowl 18x6 on 6 u foot, flame 6-10 | 85 / 28-47 | 162 / 54-90 | 396 / 132-220 | — | pinched spout, 8 chevrons |
| water pot + cover + dipper | belly 50, h 55 | 235x260 | 450x495 | crop | — | dots + chevron bands |
| small pot | 28x32 | 132x150 | 252x288 | — | — | mat foot |
| net | ring 60, skirt 190x120 | 890 long | crop | veil | — | hole 9 u = 200 px at C |
| mat | 190x120 | 893 long | crop | weave | — | 42 diagonals, 8 bands |
| ash basket (shallow) | 30x14 | 141 | 270x126 | 660 | — | Sol §5 stitches |
| broom (palm ribs, no handle) | 55, tie 8 | 258 | 495 | — | — | bundle tied with cord |
| palm-frond torch | 70, flame 35 | 330 / 165 | 630 / 315 | — | — | held high |
| green spark in the ash | core 0.5 | — | core 10, halo 90 (29) | core 18, halo 120 (31) | — | brightest saturated thing |
| small Adze glow (halo) | 10 | 47 | 90 | 220 | 440 | glow shots at C or closer |

## 3. Camera framings (h = camera height m, d = distance m; "A" = Sol shot 3 view, "B" = Sol sparks view)
| # | view | camera | light pool / check |
|---|---|---|---|
| 1 | jar on the floor at the net edge (x130,y120), looking NW: net left, shelf back, water pot right | X, h .12, d .45 -> .40 | #C6D744 under jar; jar 53 % tall, halo 480+ |
| 2 | door outside, keyhole | X, h .95, d .25 push | green on planks; lum ≥25 % |
| 3 | over the net from the door side | M, h 1.6, 35° down | green, red blink; halo 220, faces 150 px |
| 4 | boy's view from the mat looking E through the veil | W, h .3 | lamp oval at the door; pot left |
| 5 | jar in the net by his hand | C, h .3, d .6 | glow passes behind the jar; jar 290 px, hand 150 |
| 6, 8 | bowl, coconut, lamp | C, h .3, d .7 | warm lamp + green; bowl 480 px |
| 7 | net hole, her finger | C, h .45, d .6 | lamp warm from the door side |
| 9-10 | net hole, then her neck | C, h .4-.5 | green slides in; 10 red 160 px, mark 9 px+ |
| 11-13 | his hand on the jar, grab, slam | C, h .4-.6 | green; hand 150 px |
| 14 | he holds the jar up | M, h .8, d 1.1 | green jar + lamp warm behind (souring relief) |
| 15-16 | jar face, fog, crack | X | green fills the jar |
| 17 | jar bursts on the floor | M, h .3 | green flash pool |
| 18 | A: from the SW (x60,y290) looking NNE | W, h 1.1, d 3.0 -> 2.6 | 1152 px = 60 %; lamp under the door, right |
| 19 | head turns to the net | M, h 1.3 level | head on #6E467E clay, never on thatch |
| 20 | drag to the pot, looking N | M, h .8 | fingers scrape the N wall clay |
| 21-22 | from the W wall looking E: pot left, door centre, Adze right | M, h .5 | teal door behind them; lamp oval at the S jamb |
| 23-24 | his eyes; the lamp | C, h .2-.6 | warm rim on his face; flame 220 px |
| 25-26 | smash; it drops to the oil | M, h .4 | amber spill, red chest |
| 27-28 | B: from the pot (x270,y70) looking S: children left, Adze centre, shutter left-back, mat right | W/M, h .75 | #FF9827 pool; sparks to the thatch |
| 29 | LOW across the ash from the N jamb | M, h .25 | smoke; green spark halo 90 px |
| 30 | relief at the door: torch, the three | M, h 1.0, from W | torch only; sister's hand 150 px |
| 31 | sweeping; ash close | M h .9; C h .3 | slats; spark halo 120 px |
| 32-33 | door from inside, yard | W, h 1.4, push 1.0 -> .9 | flat green field; threshold #A8C748 .22 |
| 34 | mother's face | C, h 1.55 | green, red on one frame; face 60 % |
Frame 0 threat = jar + glow at 53 % of height. Every dark-Adze shot puts its silhouette on #6E467E, #2F2A6E, the
teal door or the #DE7E2A lamp patch, never on thatch (#241C47) or a floor seam.

## 4. Grade per mood (MOODS relief / calm / threat along the tension curve; Sol colours only)
0-10.8 (1-3) cold, green the only saturated light, indigo vignette .17 · 10.8-17 (4-5) calm: lamp corner warm ·
17.2 (6) short warm HOPE · 20-30 (7-10) cold -> RED at 10, rest drains to #2D2562 · 30-37 (11-14) green, 14 warm
that sours · 37-51 (15-20) cold, chest #DCE94B hot · 54-60 (21-24) threat + warm hope (lamp right) · 62 (26) RED ·
65-71 (27-28) FIRE, no white flash · 71 (29) smoke + one green point · 73 (30) warm torch relief · 77 (31) dawn grey
+ green spark · 80-end (32-34) cold green field, RED on the last frame.

## 5. NOT
No flashback light (4-7 are the same night). One warm source per room shot (lamp OR fire OR torch). No moon disc, no
orange sunrise. No grid net, no net over a face. No yard fly over 120 px halo, none crossing the doorway centre, no
flies smiling together. No lamp in the yard shot. No hex outside section 0. No glass highlight, particle blur or white
flash. No near-black field except the keyhole's inside. No "tribal hut" cartoon. No lettering.
