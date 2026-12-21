# El Silbón: sets, props, light, cameras (Opus, 11 Dec 2026, STORY v2, 30 shots)

Recipe A, svg2d, Lechuza look. People, El Silbón (~300 cm + hat), his sack: Fable. Plan cm, x east, y south, h up;
Kishi `camera()`; hh 25.5. No front grass, frame sharp, no lettering, no radial glow, never crime code. A real
Llanos home, cared for: swept floor, mended hammocks, whitewash, flowers in tins; no poverty props.

## 0. One world, one plan
Origin = centre of the doorway sill, front (S) wall line y 0. House inside x -300..300, y -460..0, bahareque walls
18 thick, wall top (solera) h 180. Gable roof of moriche-palm thatch, ridge E-W h 500 at y -230; front slope runs on
over the corredor to the eave y 240, h 190 (frayed fringe to h 178); back eave short (20 cm), frayed. Gap between the
wall top and thatch: h 180-265 at the back wall, in 70-cm bays between round rafters; ENTRY BAY x -35..105 (one rafter
broken, hanging). Corredor: packed earth, y 0..240, 4 posts (horcones Ø16) at y 225, x -380, -130, 130, 380.
Door: S wall x -45..45, h 170. Moon: az -60, el 38 (NE, BEHIND the house): the yard and plain are moonlit from y 330
out, the corredor sits in roof shadow, and the moon reaches the room only through the back gap.

## 1. Reuse from the bank, then sets
| from | function | use |
|---|---|---|
| `folklore/look.mjs` | `makeLook`, lightBlobs, ink, wob, patches, dabs, smoothPath, taperPts, paint, grain | as is |
| `legend-kishi-world.mjs` | `camera()` 93-110, `moonDir`/`moonAt` 172-180, `viewAt` 150 | copy; MOON = {az -60, el 38} |
| `legend-kishi-room.mjs` | door planks + gap hairlines + THE crack, bar "across" in staples, `crackViews`/`crackMask` 99 | door, crack (7, 8) |
| `legend-kishi-yard.mjs` | `ridge()` 106, `ground()` 181 | far tree line, plain |
| `legend-mexico.mjs` | `sky()` 92 (Lechuza moon + halos + streaks) | sky, moon disc R 130 px at F 1000 |
| `legend-rawhead-props.mjs` | `flame()` 93, `candleStub()` 227 (lit / lean / smoke), `bones()` 285 single-bone painter | candle, bones |
| `legend-glory-sets-house.mjs` | `barPose()` 80 (drop + bounce curve only) | bar drop (6) |
Kuchisake libs are not built yet. New (bank candidates): palm thatch, bahareque, chinchorro, moriche, llanos plain,
ají string, tin plate, bone row, tinaja.

**S1 corredor (porch) + yard.** Sky + moon over the roof -> far tree line (mata, y 15000+) -> morichal clumps (y
3000-9000) -> plain (short savanna, cattle path, small termite mounds) -> yard: crooked-post wire fence (y 900), pole
corral E (x 700-1300, y 300-900) -> house, open doorway warm.
Props: (1) her chinchorro between posts x ±130 at y 225, low point (0,225,h 55), two cabuyera ropes (his fingers slide
down the W rope, 1-2); (2) llanero saddle on a pole rack (-300,60,h 90) + coiled soga on post -380; (3) aloe and basil
in painted tins on a plank bench (150..280, 20); (4) tapara gourd on post 130, h 160; (5) a broom by the door.
Clearance: thatch h 245 at his mark (-40,140) (he folds ~80 cm); he rises at (-180,360), outside the eave.

**S2 inside.** Bahareque: mud over cane lattice (poles Ø8 / 40, cane / 12), lime-wash to h 150; mud fallen off in
4 patches (cane shows): under the entry bay, the door's E jamb (= THE crack, x 50, h 70-165, 2-3 cm, 7), W, E.
Underside: rafters Ø8 / 70, battens, leaf ends, bejuco ties. Earth floor, broom arcs. Props: (1) two chinchorros N-S,
hooks h 165: grandma x -130, girl x +130, low y -240, h 50 (hands meet across, 10); (2) bar 130 x 7 x 6 in forked
brackets h 95; (3) ají string on the inner lintel h 175, 25 red pods on cabuya, on a nail (ripped off in 7, hung back
in 9, never falls); (4) table 60 x 40 h 72, NE (230,-410), cowhide taburete; enamel tin plate Ø22 (white, chipped
blue rim), tallow candle 7 x 3; (5) Virgen de Coromoto print + rosary, E wall (300,-400,h 150); (6) tinaja Ø45 on a
tinajero SW (-250,-40), totuma cup; (7) felt hat on a nail, cuatro, W wall; tapara gourds on a rafter.
**Sack + bones:** sack lands between the hammocks at (0,-250). The row: 206 bones laid ACROSS the moon line,
x -110..110 at y -230 (long bones across, ribs paired, hand/foot bones in 4 clumps of ~27), count-checkable.
Plate (23-26) at the E end (122,-230); last bone set at (140,-215), past it.
**Clearances:** entry bay 140 x 85 (brim must tilt through); arm from the bay to the row ~320 cm (Fable: legend
"long, long arm"); arm sweep passes the candle 20-25 cm W of the flame (19); last shot head + brim over grandma
at (-130,-380), h 150-260.

**S3 plain.** Same plan, south: through the crack (8, figure at (300,4500), 80 px) and behind S1. Spare PL-WIDE (no
v2 shot): him walking between morichal clumps, moon behind.

## 2. Light + colour (Lechuza grade + vig as Kishi; `LK.mood(threat)` first in every frame)
| key | relief (-1) | calm (0) | threat (+1) |
|---|---|---|---|
| sky0 / sky1 / sky2 | #2a2a6a #5a4a8a #c08a9a | #1a2458 #34508a #8aa0c8 | #06142e #0e2e52 #3a6a8a |
| moon / halo | #fff4d8 #e8c8a0 | #f4f0e0 #b8c4e0 | #e8f4ff #7aa0c8 |
| plain / palm / treeLine | #8a7a6a #3a3a4a #4a3a5a | #5a6a7a #22304a #2a2a50 | #2a4a5a #0a2032 #0a1a30 |
| thatch / thatchU / post | #b08a5a #6a4a3a #7a4a3a | #7a7090 #3a3050 #4a3a50 | #3a5068 #14223a #1a2a3e |
| lime / mud / cane | #f0d8b0 #b07a50 #d8b070 | #b8b0c8 #7a6070 #a89070 | #5a7488 #2a3a4e #4a5a60 |
| earth / earthLit (moon) | #8a6048 #e0b080 | #5a4a5a #a8b0c8 | #1e2a3e #9ab4cc |
| hamGirl / hamGran / aji | #d8784a #4a5a9a #e83a2a | #b0605a #3a4a80 #c02a3a | #5a4a60 #2a3a5a #7a2a40 |
| clay / tin / tinRim / bone | #c0683a #f4ecd8 #3a5aa8 #f0e0c0 | #8a5a50 #d8d8e0 #34508a #d8d4c8 | #4a3a48 #9ab0c4 #1e3a6a #c8d8e0 |
e (constant): candle #fff0c0 / candlePool #ffb050, doorGlow #ffc46b (doorway, S1), moonPool #cfe0ff, gapSky
#a8c4e8 (sky seen through the gap / crack), shadowGround #141a30.
**Painted light, pools UNDER people:** candle = 3 nested lightBlobs (r 220/140/70) on the floor + table top round
(230,-410), 3-4 px warm rim on faces turned to it; never a blob over a face. Doorway spill
(S1) = a warm wedge on the corredor floor from the sill toward (-120,230): it lies under the hammock and the girl's
feet, her face lit only on its door side. Moon line (S2) = the gap bay outlines projected to the floor along moonDir
(`moonLine()`: p' = p + h/tan38 (-.5,.866)): a pale band y -261..-199, x -300..170, rafter bars across it,
hammock mesh shadows where it passes under them; plus a cold wash on the back wall under the gap. Yard/plain:
earthLit from y 330 out; the roof shadow edge is hard.
**Timeline** (`lightTimeline`): doorGlow 1 (1-5); candle 1 (6-18; flicker), in 19 the flame bends 6 f, dies 8 f,
smoke curl 1.5 s, then 0 to the end (v2: never relit); moon line .45 (6-18, under the candle) -> 1 (19-30); gap bay
dark (6-12), his brim + 2 eye glints in it (14, 30). Thatch sag: bulge 0 -> 12 cm (11) -> 25 cm + dust (13).
**Luminance:** PORCH (1-5) 28-38 % (moon disc + lit plain + doorway), ROOM warm (6-18) 30-36, CRACK (7-8) 26-32
with the crack a bright field, BLUE (19-30) 22-28 (bone row + gap = bright fields; lift haze as Kishi room);
near-black <= 30 %. **Dark on pale:** his head on the moon (4), fingers in the pale crack (7), tiny figure on the pale
plain (8), brim + glints in the gapSky bay (14, 30), the hand over the bone row (22, 25), the bone over the plate (25).
**Shadows:** his arm on the row = silhouette along moonDir, multiply, hard + 1.5 % copy at 30 %, no blur; candle
shadows of the two on the lime-wash, big.

## 3. Views: C [x,y,h] yaw/pitch/F/cy (cx 540); * = measured with Kishi camera(), others tune ±10 %, log
- P-YARD [-170,560,80] -66/-19/1300/1050 (push 1300 -> 1700 over 1-2): moon (657,600) over the roof, girl seated
  ~340 px at (650,1376), his head (394,1010) under the eave, doorway warm left of her
- P-GIRL* [-40,470,108] -70/-1/1500/1000: girl face (283,1012) ~120 px; doorway (133, 822-1350) behind her
- P-LOW* [-372,693,20] -60/-30/1000/1250: feet (539,1898), head + hat (539,1109) ON the moon, roof ridge below him
- P-RUN [-330,560,100] -40/2/1100/1000: girl 280 px, door (150, 835-1140), his arm over her path
- H-DOOR* [20,-330,120] 90/0/1300/960: door (441-796, 763-1432), ají (620,737), bar (620,1060), crack (412,920)
- H-CRACK* [-40,-150,125] 58/-2/1300/960: crack (535, 706-1424) fills the frame height, ají (914,551), bar right
- C-CRACK* [52,-6,140] 90/0/1100/960, plank masks: plain + figure (479, 914-994), eave edge top (736)
- H-TABLE* [60,-250,110] -43/6/1400/1000: plate (533,1079) ~130 px, flame (533,961), saint (817,645)
- H-HAMS* [0,40,85] -90/-14/900/1150: grandma face (118,1290), girl face (1032,1296), gap (540,1058-1200), row
  (540,1700), table (1017,1402); H-WIDE = H-HAMS F 700
- H-ROW* [0,-60,45] -90/15/900/1000: row (-22..1102, 997) k 5.1 (bone ~ 40-230 px), entry bay (630, 136-400)
- H-PLATE* [20,-150,45] -40/17/1320/1000: plate Ø22 = ~220 px at (538,1066), row end at its left
- H-LAST* [-60,-30,105] -103/-8/1250/1000 (push 1250 -> 1700): grandma face (506,1152) k 4.5, bay above her (620,
  729-960) pale; H-GRAN = H-LAST F 1800; H-FACE = floor level [60,-180,15] -100/5/1600 (girl face + bone)
**Shots** (view threat): 1 P-YARD .8; 2 P-YARD F 1700 .85; 3 P-GIRL .8; 4 P-LOW .95; 5 P-RUN .85; 6 H-DOOR .6 +
H-TABLE .5; 7 H-CRACK .95; 8 H-DOOR .4 -> C-CRACK .35; 9 H-WIDE -.4; 10 H-HAMS F 1300 .3; 11 H-HAMS .5;
12 H-GRAN .8; 13 H-WIDE pitch -35 .95; 14 H-HAMS 1; 15 H-ROW F 1400 .9; 16 H-ROW .9; 17 H-GRAN .95;
18 H-FACE .9; 19 H-TABLE -> H-WIDE 1; 20 H-ROW F 700 .8; 21 H-TABLE .8; 22 H-HAMS 1; 23 H-PLATE F 900 1;
24 H-FACE 1; 25 H-PLATE 1; 26 H-PLATE 1; 27 H-FACE 1; 28 H-WIDE 1; 29 H-LAST .9; 30 H-LAST push 1.

## 4. Builders (Sonnet; A first, then D, B, C, E in parallel)
- A `legend-silbon-look.mjs` + `-world.mjs`: table, STATE {PORCH .8, ROOM .4, CRACK .9, BLUE 1}, PLAN, MOON, camera
  + moon copy, VIEWS, viewAt, lightTimeline, moonLine(). Reads: this, folklore/look.mjs, kishi-world 1-30 + 93-190.
- D `legend-silbon-props.mjs`: prop(kind,x,y,k,st,t) for every prop (hammock sway, ají states, candle lit/bend/out)
  + boneRow(n) (206 seeded, count = n).
  Reads: this, kishi-props 1-40, rawhead-props 1-30 + 93-140 + 227-334.
- B `legend-silbon-porch.mjs`: S1 porch(c,t,o) -> {back, mid, front, light, at, cam, k}, thatch, doorway spill.
  Reads: this, mexico 92-117, kishi-yard 1-30 + 106-130 + 308-380.
- C `legend-silbon-room.mjs`: S2 shell, bays, door + crack + bar, moon line, sag + dust, candle pool.
  Reads: this, kishi-room 1-30 + 59-142.
- E `legend-silbon-plain.mjs`: C-CRACK plank masks + plain beyond, PL-WIDE spare. Reads: this, kishi-room 99-142,
  kishi-yard 106-130 + 181-230.
Each logs `design/anchors-*.json`, luminance per view, contact sheet at threat 0 / .9.

## Open items
1. Moon behind the house (az -60) makes 4 and the gap light true; the porch is in roof shadow (doorway + lit yard carry
1-5). 2. Arm reach ~320 cm and the brim through an 85-cm bay: Fable. 3. S3 wide (v1 shot 10) has no shot in v2: spare.

## Director overrides (11 Dec, after reading DESIGN.md; these win over the numbers above)
- REACH: his arm is 7.7 hh (~1.95 m at hh 25.3 cm) and reaches only within 2.8 hh (~70 cm) of the floor point under
  his shoulder in the gap. So the 206-bone row runs ALONG the back wall, directly under the gap (not ~320 cm out);
  the two hammocks hang parallel to the back wall, close to it; the table with the candle stands against the back
  wall at one end of the gap (his `sweep` passes it). Wall top 6.2 hh or lower, gap 1.0 hh high x 3.5 hh wide.
  The S2 views are re-framed from these positions; the Fable check in T2 confirms them before any slice is built.
- MOON az -60 el 38 behind the house: accepted. The porch (S1, shots 1-5) gets its light from the warm doorway,
  the moonlit yard/plain and the moon disc; his silhouette reads against the moon and the lit yard, his rim from
  the moon (Fable's rim colours).
- PL-WIDE: kept as a spare view only; v2 has no plain wide shot (shot 8's far figure is seen through the crack).
