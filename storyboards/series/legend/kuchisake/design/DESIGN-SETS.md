# Kuchisake-onna: sets, props, light, cameras (Opus, 10 Dec 2026, STORY v2)

Recipe A, svg2d, Lechuza look. People, creature, mask, shears: Fable. Kishi units: plan cm, x east,
y south, h up; Adze `camera()` (yaw 0 east, 90 south; pitch + down); hh 25.5 (her 199, grandma 143,
girl 125). No grass row in front, frame sharp (blur <= 1.6 px on light discs only), nothing brighter than the
subject, no lettering, no radial-gradient glow (ep01, Yuki), never crime code.

## 0. One world, one plan
Origin = road A centre at the end of the bend. Road A (380 wide, U-gutters with lids to y ±215) comes from the
north round a r 1100 bend and runs east to the corner (x 7400-7800). Pole lamps on the north edge every 25 m:
L1 (0,-240) blinks on, L2 2500, L3 5000, L4 7400 (corner); head 110 out over the road, h 460. Phone box (7950,-300).
Lane B (340 wide, x 7600) runs south, unlit, to the home at its end (front y 4400, door on the lane axis);
L5 (fluorescent tube, h 430) at (7700,4050). Moon az 100, el 14 -> 22; dusk afterglow in the west.

## 1. Reuse, then sets
| from | function | use |
|---|---|---|
| `folklore/look.mjs` | `makeLook`, lightBlobs, ink, wob, patches, dabs, smoothPath, taper, paint, grain | as is |
| `legend-adze-sets.mjs` | `camera(v)`, `shape()`, `discs()`, cut/ell/bil/sub/line/px | copy verbatim |
| `legend-hachi.mjs` | `pole()` 908 + `poleDetail()` 1193 | poles; `tone()` -> `LK.M` keys |
| `legend-hachi.mjs` | `minka()` 918 + `minkaDetail()` 1204 | kawara roofs |
| `legend-hachi.mjs` | `shoji()` 1020, `shojiDetail()`, `fibres()`, `grain()`, `tatamiDetail()` | door, screens, wood, mats |
| `legend.mjs` | candy in `ground()` 139, `vending()` 200, `lamp()` 219 | geometry only; pools = lightBlobs |
| `legend-mexico.mjs` | `sky()` 92 | moon + halos, add afterglow |
Not reused: Hachi `castShadow` (blur), `folklore/sets` houseOutside (grass).

**S1 street (1979 small town).** Sky + afterglow -> far kawara roofs, TV aerials -> garden trees -> N: block wall
h 150 at y -205 (openwork band h 100-125), houses, warm frosted windows -> poles, sagging wires (h 820, 600) ->
patched asphalt, edge lines, gutter lids -> S: plank fences, pots. Props: (1) curve mirror at the bend (-150,-260),
Ø60 at h 250 (a tiny bent copy of the two in A-SIDE); (2) red vending machine (1200,235); (3) dagashi shop
(2600-3100), shutter half down, bench, candy jars; (4) round red post box (3800,225); (5) tricycle (4300,-230);
(6) THE wall at L3 (9): moss streaks, chalk hopscotch; (7) transformer on L2.

**S2 phone box.** 90 x 90, h 215, aluminium posts, glass all round (mullions h 90, 180), red roof cap with a tube,
bifold door S face (open 0..1; cracked = .25). N wall shelf h 95: pink phone (23 x 22 x 13, dial Ø11, coin slot,
return cup, receiver hung / at ear, curly cord), 10-yen coins, directory on a chain, moths. Glass = world
behind tinted + streaks + `fog` Ø25 (20). W glass faces the corner (17, 20).

**S3 home.** One storey (x 7200-8400), kawara roof (ridge h 520), dark boards below plaster, tiled hood. Front 300
wide, h 180: 2 fixed panels (60) + 2 sliding leaves (90), lattice backed with paper, 2.5 cm gap over the sill.
Out: milk box, blank nameplate, bicycle, morning glories. In: genkan (y 4400-4580, pebble concrete), step up 35,
corridor, tatami room behind W shoji. Props: (1) pendant (7600,4650, h 225), fringed shade, pull cord (29); (2) phone
corner E wall (7790,4680): black dial phone on a doily, pencil on string, calendar (19); (3) bar 6 x 4 x 120, leans
by the door, across both leaves at h 95 from 26; (4) getabako + vase, sandals, her shoes, umbrellas.

**Props (D).** Candy bag: kraft 11 x 15, top folded twice, paper string to the strap; on strap / in hand / empty.
Candies: bekko-ame, amber discs Ø2.2 x 0.6, dark rim; the bag holds 9 (the 10th is in her cheek).
Scatter (21): 9 seeded spots within r 250 of (7480,20), .15 s apart, bounce + roll; wet gloss (32).

## 2. Light + colour (Lechuza grade + vig as Kishi; `LK.mood(threat)` first in every frame)
| key | relief (-1) | calm (0) | threat (+1) |
|---|---|---|---|
| sky0 / sky1 / sky2 | #3a2060 #8a3a7a #ffa860 | #24205a #4a3a8a #d07a7a | #061430 #0e3050 #2a6a78 |
| roof / plaster / board | #5a4a7a #e8b890 #6a3a4a | #34306a #b89ab0 #3e2a50 | #0e2a44 #3a6070 #0e2236 |
| block / road / roadLit | #c89a8a #6a4a6a #f0b070 | #8a7a9a #3e3a62 #d89a6a | #2a4a5a #142a40 #a88a6a |
| pole / tree / red | #b8a0a0 #4a3a5a #e04a3a | #8a849a #2a2a5a #b83a4a | #3a5a66 #0a2a36 #6a2a4a |
| glass / pink / candy | #a8c8e0 #ff9ab8 #ffb030 | #8aa0c8 #f08aa8 #f0a030 | #4a7a8a #c07a98 #c08040 |
| iwall / wood / tataki (4: +half) | #ffcf8a #c8783a #9a7a6a | #f0a860 #a05a3a #7a6a6a | .5 #9a6a8a #5a3a5a #3a4a6a; 1 #2a3a78 #1a2a50 #142440 |
| paper (inside) | #fff0d0 | #f4dcb0 | #8a8ab0 + `doorGlow` |
e (constant): bulb #fff0c0 / bulbPool #ffc070 (S1), tube #eaf6ff / tubePool #a8c8ff (box, L5), pendant
#ffe0a0 / pool #ffb050, afterglow #ff9a5a, window #ffc46b, doorGlow #bcd8ff, shadowGround #1a1730, shadowPaper #2a2440.
**Painted light:** pools = 3 nested lightBlobs (r 420/260/140 cm, ground-squashed), lit side + 3-4 px rim on
faces turned to them; bulb disc <= 40 px in face shots.
**Timeline** (`lightTimeline`): afterglow 1 (1-7), .5 (8-16), 0 (17+); L1 on .6 frames 0-2, off 3-6, on 7-9, off
10-11, steady from .4 s; L2-L4 1; box tube 1 (17-24); L5 1; pendant 1 (19, 25-28), off on the cord pull in 29 (4 f +
6 f filament); moon .5 -> .9 (17+).
**Luminance:** DUSK (1-7) 30-38 %, LAST (8-16) 26-32, BOX (17-24) 26-32, LANE (23) 22-26, HOME 32-38, BLUE (29-34)
22-28 (paper = bright field); near-black <= 30 %. Dark on pale: hair on afterglow (5), mask in L4 pool (7),
shadows on roadLit (16) and doorGlow (30, 34).
**Shadow rule:** Fable's `shadow` / `doorShadow` silhouette (cm, feet 0) projected from the lamp, multiply, hard
edge + a 1.5 % larger copy at 30 %, no blur. Ground (16): a vertical plane through her feet facing L3,
p' = L + (p - L) L.h / (L.h - p.h); she at (5780,10): the tip passes the girl (6000) to the lens.
Paper (30, 34): plane y 4400, Lw = (x 7700, h 430), p' = Lw + (p - Lw) 350 / (350 - d), d = her gap to the door
(8 cm: x1.02, head ~186 above the paper top 172, so first coat + shoulders only); clipped to paper, under the bars.
**Shots** (view threat): 1 A-SIDE push F 1750->2000 .3; 2 A-MASK .45; 3 A-GIRL .5; 4 A-GIRL F 1100 .5; 5 A-RUN .4;
6 A-TRACK .35; 7 A-BACK .6; 8 A-FRONT .9; 9 A-WALL .85; 10 A-TALL .9; 11 A-UNMASK 1; 12 A-BLADES 1; 13 A-TWO .8;
14 A-TALL F 1300 .6; 15 A-UNMASK, girl passes behind .5; 16 A-SHADOW .85; 17 P-OUT .6; 18 P-CLOSE .6; 19 H-PHONE
-.3; 20 P-GLASS .95; 21 P-THROW .7; 22 C-KNEEL .6; 23 R-LANE .7; 24 C-HANDS .8; 25 H-OUT .6; 26 H-DOOR F 1700 .3;
27 H-WIDE -.6; 28 H-GIRL .2->.7; 29 H-WIDE .9 (BLUE); 30 H-DOOR .95; 31 H-GRAN .8; 32 H-GAP .85; 33 H-DOOR .7;
34 H-SHADOW push F 1300->2300 1.

## 3. Views: C [x,y,h] yaw/pitch/F/cy (cx 540); px from camera() on this plan, tune ±10 %, log
- A-SIDE [-40,360,125] -90/-6/1750/1060: her feet x 300, mask (680,1338); girl x 828, y 1244-1847; L1 (674,115)
- A-MASK [30,-20,100] 180/-5/1300/960: mask (540,965) k 21.6; A-GIRL [-50,-20,118] 0/8/1500/960: face (540,1129) k 20.9
- A-RUN [700,60,45] 184/-4/1300/1250: girl (379, 1152-1449) on y 90; she bent (581,1170-1415); bend, afterglow
- A-TRACK [girl.x+60,420,110] -90/-2/1500/1000: girl (540, 999-1449)
- A-BACK [4870,-29,120] 0/-1/1900/960: girl head (818,1110) k 14.6; mask far (517,934) in the L4 pool (464,738)
- A-FRONT [5035,80,108] -90/0/1800/900: mask (360,900), girl face (810,936), k 18, blades between
- A-WALL [5000,-40,186] -90/48/1000/960: girl at the wall (540, 647-1102)
- A-TALL [5000,-150,95] 90/-38/1000/1100: head (540,972), hip 1747, L3 just above (rim); A-UNMASK = A-TALL F 2000
- A-BLADES [5085,30,106] -135/0/900: mouth corner k >= 25; A-TWO [5030,220,100] -90/-4/1300: both, k ~5.5
- A-SHADOW [6250,60,40] 180/8/1100/960: girl feet (757,981), 550 px; she (657, 441-900) back-lit by L3
- P-OUT [8330,-319,135] 180/0/1500/960: box (466, 641-1499); girl head (506,1052); she via W glass (373, 877-1180)
- P-CLOSE [7950,-340,115] 90/0/720: face k 18; P-GLASS [7985,-290,140] 200/2/1300/960: grin on glass (542,765) k 15
- P-THROW [7700,220,120] -64/0/1300/1000: door (580, 770-1291); candies fly at the lens
- C-KNEEL [7050,60,80] -10/3/1500/1000: she (579, 696-1216); box (224,706); girl behind (950, 813-1111)
- C-HANDS [7380,40,70] 0/45/1600: palm + candies k ~14
- R-LANE [7600,girl.y-300,120] 90/-1/1400/960: girl's back (540, 961-1549); door (540,958-1032), L5 (496,847), moon
- H-OUT [7600,3900,130] 90/0/1500/1000: front x 90-990, door (540, 850-1390) k 3; L5 off left
- H-DOOR [7600,5000,125] -90/0/1300/960: front 215-865, top 841, sill 1231; girl at the sill (540, 960-1299)
- H-WIDE [7380,5100,150] -70/6/1000: pendant top, shoji left, door right; H-PHONE/GIRL/GRAN: face >= 324 px
- H-GAP [7600,4470,12] -90/5/1100/1000: gap (540,1076) k 15.6, candy 34 px
- H-SHADOW [7600,4900,110] -90/0/1300->2300/960: paper fills (675-1351 at 2300), girl's head (540,960)

## 4. Builders (Sonnet; A first, then D, B, C, E in parallel; E wires B's `street()` last)
- A `legend-kuchi-look.mjs` + `-world.mjs`: section 2 table, STATE {DUSK .3, LAST .6, BOX .55, LANE .7, HOME -.5,
  BLUE .9}, PLAN, camera() copy, VIEWS, viewAt, lightTimeline. Reads: this, folklore/look.mjs, adze-sets 62-118.
- D `legend-kuchi-props.mjs`: prop(kind,x,y,k,st,t), every prop above + pole/lamp/tube/wires. Reads: this,
  hachi 908-917 + 1193-1203, legend.mjs 139-235.
- B `legend-kuchi-street.mjs`: S1 street(c,t,o) -> {back, mid, front, light, at, cam, k}, groundShadow().
  Reads: this, hachi 918-941 + 1204-1224, mexico sky().
- E `legend-kuchi-box.mjs`: S2 + glass layers, lane B + home outside. Reads: this, hachi 918-941.
- C `legend-kuchi-home.mjs`: S3 inside, paper door, lamp off, paperShadow(), H-GAP sliver. Reads: this, hachi
  1020-1077 + 1225-1248.
Each logs `design/anchors-*.json`, luminance per view, contact sheet at threat 0 / .9.

## Open items
1. hh: Fable 25.0, here stock 25.5 (her 199). 2. Fable's paper #f2d9a0 vs "glows blue": here `doorGlow` #bcd8ff
after 29, Fable keeps the shadow colour. 3. Bag = 9 candies (10th in her cheek): confirm.
