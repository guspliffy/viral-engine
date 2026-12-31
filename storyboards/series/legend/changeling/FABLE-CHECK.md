# The Changeling: Fable check of the combined sheets (4 Dec 2026, the one check)

Judged: `out/legend-changeling/sheets/combined-heroes.png`, `combined-states.png` and the full-size stills in
`work-combined/`, against Sol's refs `ref/changeling-1..5*.jpg` (Jonny's approved look, 3 Dec) and `docs/rules/story.md`.
All px are in the 1080x1920 frame (ref px = value / 1.1477). Hex marked "approx" is my eye: sample the ref, the ref wins.
Colour keys are the look module's (`M.*`). Tags in brackets = design-guide section (heading level).

Short verdict: the sets are close to Sol (kitchen slit, hearth wall, half door: good). The cradle, the changeling's
face, the jig and everything about the mother are not yet Sol's film. No lettering found except one "x" on a plate (item 3).

## Verdict per frame

| Frame | Verdict | Why, in one line |
|---|---|---|
| I1 frame 0 | FIX | A brown tub hides gown, hands and patch (rim at y 1268, ref 1730); grey skin; smiley grin with cat eyes; bonnet is a ring round the whole face. Room behind: OK. |
| I7 jig | FIX | Floor-length gown, no legs, no kick, one hand on a grey stick: no jig, no pipes. Door, dresser, table: OK. |
| I9 iron | FIX | Furthest from its ref: mother is a 45 degree plank floating over the hearth, 44 % too big, scissors point away; changeling under her feet, blue, facing camera, mouth = black mail slot. Hearth wall: OK. |
| I10 doorstep | FIX | Her arm is a 60 px pole, the baby's arm a pipe elbow, baby runs out of frame, looks at camera; sky and spill pale. Baby's face: OK. |
| shot 4 | FIX | Mother reads as a man in a waistcoat and a hat (boxy shoulders, pole neck, striped hair block). Baby in bonnet: OK. |
| shot 8 | FIX | Fairy shadows read as three stockings on a line. |
| shot 11 | FIX | Two scales in one picture; she looks up at the camera with her hand on the baby's face. |
| shot 12 | FIX | Night-dark, grey, and it spends the wide-jaw face 45 s before the attack. |
| shot 14 | FIX | Her back covers the window: no rath, no lights. |
| shot 15 | FIX | Dog reads as a seal with dinosaur spikes and a googly eye. Dresser: OK. |
| shot 20 | FIX (small) | Set OK. Wise woman's arms are a black jagged shape; mother faces us, not her. |
| shot 30 | FIX (small) | Scissors sit on the hood, a rafter runs into her head. Eggshell row: lovely, keep. |

## Builder notes, verified

- Bowl hides gown and hands in frame 0: TRUE, the biggest single miss (item 1).
- Changeling 20 % wider than ref 2: NOT in the combined frame. At k 1.5 the face is 325 px (ref 321), bonnet 530 (ref 517). Keep 1.5. What is off is height (100 px too high) and the sleeve shape (items 13, 18).
- fallen_back has straight sprawled legs: TRUE, and the torso leans 45 degrees (item 9).
- Dog about 1 m: TRUE, make it 80 cm, but length is its smallest problem (item 11).
- Baby's reaching arm a stub: TRUE (item 10).
- Mother too big in shot 11: in numbers she is too SMALL (9.5 px/cm beside a 17.4 px/cm cradle); the fault is two scales in one frame (item 20).
- Scissors in front of the hood in shot 30: TRUE (item 21).

## Fix list (* = the five that matter most; do 1, 13, 14, 8, 9 first, then the other hero items 18, 19, 10, 15, 16)

### Sets, CS

1. * **Cradle (prop + cradleNight / morning close view), ref 2 and ref 1.** One egg outline: the hood's side rims run
   unbroken down into a LOW front wall. Close view: hood top y 331, sides x 67-940, front rim top edge y 1730 at centre
   (now 1268), herringbone band y 1750-1900. No flared bowl lip wider than the hood, no dark dish under it (medium views
   get two curved wooden rockers, `M.wood`). Medium views (chairWide, hearthCradle, halfDoor, dogCorner, kitchenSlit):
   front wall = 22 % of the cradle's height (now about 40 %). Rim honey `M.wicker` #bc782e with a wrapped binding every
   110 px (close view), shade `M.wickerS`, inside lattice `M.wickerBack`. Scissors on the thread, every view: OPEN 60
   degrees, hollow ring handles (9 px stroke, hole visible), both blades visible, `M.ironCold` / `M.ironFacet`; close view
   box x 469-653, y 476-648 on a red thread from the apex. Now two solid grey ovals behind the bonnet. [A10, A2]
2. **Frame-0 room, ref 2.** Fire: replace the zigzag triangle flames (cradleNight, chairWide, morning) with stacked
   turf sods (rounded loaves about 150x60 px, `M.turf` / `M.turfS`, 4 courses) over glowing lumps `M.fire` #cf6936 with
   `M.fireCore` #ffa537 top edges; its glow lands on the hood's left rim and the floor. Sill fingers: 4 fingers, each 40 px
   thick at the sill tapering to a 26 px blunt tip, 125 px long, leaning 12-15 degrees right, one soft bend, box x 735-915,
   y 215-390, `M.fingers` / `M.fingersS`, `M.moonRim` on the upper edge. Now 22 px candy-cane hooks. [A10, A2]
3. **Light and small things.** (a) chairWide: the pale window quad is drawn OVER the mother's shoulder; put it on the
   wall, behind people. (b) No lightBlob edge may cross a face or bonnet (frame 0: a warm blob cuts the face in half);
   centre blobs on the fire or moon, outer ring alpha .10 at most. (c) morning view must say "morning" at a glance: fire =
   grey ash + 2 embers, no flames; a warm trapezoid from the window over hood top and floor (`M.spill` #e5a060, .22,
   screen). (d) kitchenSlit: remove the "x" on the lower-right plate (reads as a letter); tipped jug as ref 3 (round body
   about 150x110, neck, open mouth, leaf pattern `M.plateB`, cream spill), now a pill shape. [A8, house rule]

### Hearth, CSH

4. **Coals (hearthIron, hearthCradle, kitchenSlit), ref 4.** Now a row of orange bread rolls on a ledge. Make a low
   mound on the firebox floor: 380 px wide, 70 px tall, 10-12 lumps of 40-60 px in two overlapping rows, body `M.ember`
   #a64c32, top edges `M.fireIR` #dc7136, 4 specks `M.fireCore`; firebox inside dark maroon (`M.hearth`). Keep the two
   steam wisps. [A10]
5. **hearthIron floor and seat, ref 4.** Below y 1450: flat flagstones (slabs 300-500 px, 6-7 joint lines in
   perspective, `M.floor`). A stone hob at right, x 720-1080, y 1175-1450, for her to sit on. Remove the brick staircase
   that fills x 200-1080, y 900-1900; the hearth front is 2 courses of rough stones 150-260 px wide, not small bricks.
   hearthCradle: the rafter ends at the thatch line (now hangs to x 150-260, y 850-1000, into her head). [A10, A3]

### Outside, CSO

6. **Doorstep, ref 5.** Sky `M.skyDawn0` with no lightening wash on it; 4 rose bands `M.skyDawn1` #c47e9e, 30-45 px
   thick, 300-600 px long (now thin mauve); step `M.stoneTread`. Door spill = warm `M.fireSpill` #fcae65 into `M.spill`
   #e5a060, two soft steps, hugging the door foot and reaching the baby's head and pillow; now a pale pink hard-edged
   triangle that reads as a sheet of paper. Thatch = a fringe of single hanging strands, 12-20 px wide, 90-170 px long,
   uneven (`M.straw` + dark gaps), replacing the flat band; drop the icicles (not in the ref). [A8, A9]
7. **ratWindow.** Opening 560 x 620 px (now about 300 x 370), so the rath is at least 260 px wide and each light a 14 px
   core in a 60 px halo. Frost ferns only in the lower corners, 180 px tall at most, none across the rath. [A1, A3]

### People, CP

8. * **Mother's head, hair, shoulders, line (every frame), ref 4.** Head rounder, width:height 0.9 (now a long
   trapezoid, about 0.75); neck 0.3 head long (now about 0.6, a pole). Eyes round-almond with visible white, dark iris
   40 % of the eye, brows that lift; now two stern dark slits. Hair: smooth cap `M.mHair` with a centre parting and a
   round bun (0.45 head) low at the back, hairline curving round the forehead; now a striped block that reads as a hat.
   Shoulders 1.5 head widths at most, sloped (now about 2.3, boxy, with strap pads). Shawl: a soft crossed triangle over
   round shoulders with herringbone weave lines, colour RESAMPLED from ref 4's shawl (olive, approx #84853a / #5a5e28;
   the look module's #4f6a4a is from my brief, not from Sol), cuff key the same. Outline smooth and even, 4-5 px, like
   sets and creature (now 8-10 px, wobbly, doubled: she looks pasted in from another film). Iron light on the face: one
   hard patch on cheek and jaw edge toward the iron, 25 % of the face at most, not a red mask. [A4, A6, A9]
9. * **fallen_back becomes "seated on the hob", ref 4.** Torso 10-15 degrees back from vertical (now about 45), hips on
   the seat, knees bent 90, shins down, both feet on the floor; skirt one bell from lap to ankle, apron over the lap with
   its eyelet hem at the shin. Scissors arm: elbow bent about 110 degrees, hand 45 cm forward and 10 cm below the
   shoulder, `{ o: [0.10, -0.10, 0.45] }` (out positive); the apron wrap is one fold, 1.3 hand widths at most (now a
   150 px white cylinder). Free hand palm down on the hob edge by her hip, `{ o: [0.25, -0.45, 0.0] }`. Head turned and
   tipped down to the changeling, mouth a small open "o". [A7, A4]
10. **Doorstep hand and baby (I10), ref 5.** handDown: sleeve 240 px wide entering the top edge at x 710-985, tapering
    to 170 px at the cuff (cuff centre 745, 760), olive (the resampled shawl hex), one lighter fold stripe; cream lace cuff
    60 px with 5 scallops and eyelets; hand 360 px long, open, palm to us, thumb + 3 lobes, fingertips at (540, 1060). Now
    a 60 px straight pole with a tiny fist. Baby: head 3/4 turned UP to the hand, pupils top-right (now front-on at the
    camera); a folded blanket pillow under the head (x 18-271, y 1280-1452, `M.blanket`, 2 fold lines); reaching arm from
    the swaddle's upper edge by the chin, 150 px long, 60 px thick, tapered, hand 75 px with thumb + 3 stub lobes, meeting
    her fingertips at (512, 1085); now a pipe elbow from mid-swaddle. Warm rim `M.fireSpill` on the head's left edge. [A7, hands]
11. **Dog (shot 15).** Must read "collie" at phone size. Body 80 cm, shoulder 50 cm, chest low, rump against the wall;
    4 legs visible with white socks, white chest ruff and blaze, pointed muzzle 1/3 of the head length, two ears laid
    back (one torn), tail tucked. Hackles = 9 short fur tufts, 3-4 cm high, ONLY from shoulder to mid-back (now saw teeth
    from neck to rump). Eye 4 % of head length with a white crescent on the cradle side (now a round googly eye). Growl
    pose: lips lifted over 4 teeth, head low and level, legs under the body. [A4, A2]
12. **Three poses.** lean_cradle: face DOWN into the cradle (nod +35 degrees: top of her head and one cheek), hand on
    the hood rim, never on the baby's face. window_look: palm flat ON the sill. Wise woman lean_halfdoor: two forearms
    folded on the door edge as clear sleeves with two simple skin-colour mitten hands (now a black jagged shape that reads
    as claws); face lines = 5 thin strokes, not black patches. [A7]

### Creature, CC

13. * **Frame-0 figure: grin face, bonnet, body, ref 2.** Eyes: almond 95 x 34 px, a straight heavy upper lid 7 px
    thick cutting the top third, the whole visible eye yellow `M.chEye`, a ROUND pupil 16 px tucked under the lid toward
    the nose; inner corners 70 px apart. No slit or cat pupil. Nose: two teardrop slits 10 x 22 px, 14 px apart, no nose
    bump. Mouth: a thin line 190 px wide, nearly flat, corners up only 12 px, each ending in a short crease (now a big U
    smiley). 4 curved cheek lines each side from nostril to chin, 4 forehead lines (the lowest dips between the eyes), one
    pouch line under each eye. Head wider than tall (310 x 290), flat chin; ears 70 px tall at eye-to-mouth level, one
    inner curl, lying OVER the frill. Bonnet: the cap band stops at the ears; jaw and chin are free above the bow (now a
    white ring under the chin, an astronaut helmet); 11-12 scallops about 75 px wide, one eyelet each, 5 five-petal
    flowers on the band. Body: sleeves are sloped teardrop puffs from a wide yoke (shoulders x 218-792), not two balls
    beside a column; gown a bell 690 px wide at the hem; hands hang relaxed over the smocking, each 110 x 185 px, thumb +
    3 lobes; red patch 80 x 92 px on the screen-left flank with 6 stitch ticks; scalloped hem, one eyelet per scallop. [A6, A11]
14. * **Jig (I7), ref 3 and ref 1 lower left.** Gown hem at the KNEE: hem y 1265, 245 px wide (now floor-length,
    430 px); figure stays 705-1452. Legs 190 px long in white stockings (`M.linen`), mustard shoes (sample ref 3, approx
    #d9a02a); standing foot on its toe at (640, 1440), the other leg kicked to screen right, knee bent, foot at
    (800, 1360); a cast shadow ellipse on the moon patch. BOTH hands on the chanter: cream (`M.ring`), 26 px thick,
    230 px long, 20 degrees off vertical, in front of the chest. Bag: dark green oval 200 x 170 px under the screen-right
    elbow, IN FRONT of the gown (`M.bag`). 3 drones in dark wood (sample ref 3, approx #3a2a2e; now thin grey sticks),
    16 px thick, 3 cream rings each, 260 / 220 / 180 px, fanning up-right 25-40 degrees past the bonnet. Gown cream-white
    on the screen-right 60 %, moon-blue shade patch on the left 40 %; skin no darker than `M.chSkin` moon #8e9aa8. [A7, A8]
15. **Jaw face (I9, lunge), ref 1 face 4 and ref 4.** Mouth = a tall rounded arch INSIDE a stretched head (chin
    drops, head 1.25x taller, cheek lines follow the mouth edge): 0.6 head high, 0.55 head wide. 7 blunt teeth above and
    7 below, separate, each 1/8 of the mouth width, gaps between; teeth resampled from ref 4 (cream-grey, approx #d8cfb8;
    #9a9a92 reads as a grey comb); inside `M.chMouth`, lower lip `M.chGum`. Eyes round, yellow, dark rim, pinpoint pupil,
    a dark socket patch. The bow sits BELOW the chin, never over the mouth. Now a black rectangle hanging under the head
    with a comb of tiny teeth on top only: a mail slot, not danger. [A6]
16. **Crawl (I9), ref 4.** Seen from the side: body low and level, head up in 3/4 at its target, both hands flat on the
    floor ahead of the chest, elbows out; gown bunched, smocking in curved rows round the back (now straight columns on
    a flat plank), patch on the flank, scalloped hem. Hands: palm + thumb + 3 lobes, each lobe 24 px thick at the root
    for a 150 px hand, blunt, gaps narrower than a lobe (now 5 thin fanned fingers, against the simple-hand rule). Colour
    in iron light = ref 4, NOT moon blue: sample ref 4 and set the threat stop of chSkin / chSkinS / linen / lace to it
    (approx skin #a89a74, shade #7a7458, gown #eadfc6); iron-red cheek patch `M.chCheek` on the side toward the scissors. [A7, hands]
17. **Fairy shadows (shot 8).** Three thin PEOPLE on the wall, not bars with a bulb at the bottom. Each: oval head
    60 px at the TOP, neck 90 px long and 14 px thin, shoulders no wider than the head, body tapering to the wall-floor
    line, one arm with 4 finger wisps reaching down to the hood. Heights 900 / 1000 / 850 px, x 480-1000, tops bending
    30 degrees toward the cradle under the thatch. `M.vig` core with a `M.wallS` edge. [A2]

### Staging (sheet placement only)

18. **Frame 0.** Threat 0, not 0.3: at 0.3 the palette sits 60 % toward the moon stop, which is what turns skin grey,
    linen blue-white and wicker brown (shot 11 at NF 0.1 shows the right colours). Danger comes from the face, not the
    grade. Changeling 100 px lower: bonnet top y 705 (now 556), eyes y 919, bow knot y 1130, hands y 1270-1450 at
    x 308-411 and 595-699, smocking rows y 1310 / 1383 / 1475, hem y 1680-1740. Keep k 1.5. Clip at the new rim, y 1730.
19. **I9.** Mother u 9.5 -> 6.6 with pose 9: pelvis on the hob at (880, 1180), head box x 802-986, y 625-832, feet
    y 1452 at x 500-640. Changeling k = ccK(6.6) = 0.69, flipped to face HER (screen right): bonnet box x 113-377,
    y 1040-1406, body trailing off the left edge, hands on the floor y 1450-1590. Scissors pivot at (520, 965), tips
    pointing left-down at the changeling, 150 px from its frill. Nothing but floor below y 1600.
20. **Shots 11 and 12.** Shot 11: use hearthCradle (NF), mother u = `at.cradle.k`, standing at the hood's left side in
    lean_cradle, her head no more than 250 px above the hood top. The 3-frame yellow eyes = a cut to the cradleNight
    close view, changeling alone. Shot 12: MO light at threat 0; face = scream, NOT jaw (the jaw belongs to 72 s): the
    cackle mouth (wide D, 0.35 head high) with eyes squeezed shut, both fists up at ear height (`fingers: "fist"`), a
    flush `M.chCheek` at 35 % on both cheeks.
21. **Shots 14, 15, 20, 30.** 14: mother at x 300, 3/4 back, head top level with the window top; the right 60 % of
    the window (rath and every light) stays clear. 15: dog in the corner, x 780-1000, rump at the wall-dresser joint,
    facing the cradle at screen left; a moon patch on the hood so its dark mouth reads. 20: mother at x 820 in profile
    toward the wise woman, one hand at her chest, not covering the wise woman's shoulder. 30: scissors hand at hip
    height, x 420 at most, 150 px clear of the hood; mother at x 150, looking at the cradle; the bonnet lies on the
    bedding with the full frill above the lowered rim and its ties over it.

## Where I think a source is off (one line each, no action unless the director wants it)

- Sol's refs disagree twice: ref 3 has a wooden rocker cradle (default: wicker everywhere, as built), ref 5 an olive sleeve where ref 4's is indigo (default: olive = the shawl over her arm).
- My own brief yields to Sol where they differ: frame-0 face 420 px (ref 321), the mother's "dark almond" eyes (ref: round, with white), moss shawl (ref: olive).

Count: 21 items. People and creature 10 (CP 5, CC 5), sets and light 7, staging 4. The bracket tags are matched to
the guide's section headings only (I did not read its lines for this check), so the known-vs-NEW tally is the
director's to make; my one NEW candidate is item 18 (a mood stop that recolours the hero's own local colours).

DESIGN: FIX 21
