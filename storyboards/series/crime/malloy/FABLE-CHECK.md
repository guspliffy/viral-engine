# FABLE-CHECK: Iron Mike Malloy, combined design sheets (4 Dec 2026)

The one Fable check before the build. Target = Jonny's locked Sol refs in `design/sol/`. Look = crime, hand-inked
old cartoon, heavy dark ink on every shape. Sheets are in `/mnt/project-files/videos/old-cartoon/crime-malloy/design/`.

Px values are at 1080x1920 and read off the compare sheets by eye ("about"). `hh` = head heights, as in
DESIGN-PEOPLE.md. Hex values marked (est.) are judged by eye: sample the Sol ref for the exact value.
The caller's cap of 4 items per lib file replaces the check prompt's cap of 15.

## Per sheet

| Sheet | Verdict | Why in one line |
|---|---|---|
| `mike-kit-compare-r4.jpg` | FIX | Head is a box with dark-glasses eyes, hat crown jagged, coat A a rectangle on thin legs, bar slump broken. Mittens, nose, scarf coat, crutch state read. |
| `mike-S34-compare-r5.jpg` | PASS | Face, frost, snow lumps, open shirt and mittens read at once. Gets the head fix from M1 for free. |
| `cast-sheet-A-r0.png` | FIX | Tony passes (garters, towel, brow bar). Red: ears float off the head, hair reads as a cap. |
| `cast-sheet-B-r0.png` | FIX | Undertaker and police pass. Fruit man sits on a plate, Hershey Green has no eyes, two story props missing. |
| `bar-compare-S01-r1.jpg` | FIX | Layout matches Sol. Mike's face is wrong in three places and a light veil washes out the stove and the ink. |
| `bar-cams-sheet-r2.png` + `bar-compare-A1-r2.jpg` | FIX | A1/A2 are hazy and olive with no black; A4/A7/A12 are orange-red. Two different rooms. |
| `barcams-sheet-r1.png` | PASS | Dark, inked, person marks sit well. A11low (S54 alt) shows only a blank wall: see open questions. |
| `out-compare-S44-r4.jpg` | FIX | Hat, lamp, crates, cab pass. Snow shapes read as blocks and popcorn. |
| `out-compare-S34-r4.jpg` | FIX | Bench, trees, ice pass. Footprints read as plates, bucket as a tin drum, houses have domes. |
| `malloy-E4-compare-r1.jpg` | FIX | Composition matches Sol. Light is yellow-green, glass is dull, blanket is the brightest thing in frame. |

## Known open items

| Item | Result |
|---|---|
| Bar 3D set has less ink weight and value contrast than Sol | CONFIRMED: B1, B2 |
| Mike costume B coat less round, boxy sleeves | PARTLY: coat B's bell is fine. The boxy one is coat A; square cuffs are on both: M3 |
| Cast armcheck ARM_RATIO WARN on the fruit set | CONFIRMED: C1 |
| Undertaker head ink 4 px (want 6) | CONFIRMED, small: C4 |
| Insurance case + Hershey mirror card not built | CONFIRMED: C3 |
| Fruit skirt a flat saucer | CONFIRMED: C1 |
| Extras ink mismatch | DROPPED: 3 px ink and wall browns are the spec (DESIGN-PEOPLE section 8), they must sit back |
| Room lamp halo too yellow-green | CONFIRMED: R1 |
| S44 window-sill snow reads as blocks | CONFIRMED: O3 |

## Fix list (one Sonnet builder round)

### `tools/svg2d/lib/crime-malloy-mike.mjs`

**M1. Head and eyes (every view)**
- WRONG: the skull is a box with a flat top and a square jaw. In the front view the eyes are filled dark with a
  heavy lower rim and the grey brows sit on top of them, so he wears dark glasses and looks stern. Stubble is dots
  on pink skin, the off-white chin mass is missing.
- DO: skull round, 1.07 wide, no straight edge. Eyes 0.26 x 0.24 hh, off-white fill, lid covers the top 0.10 hh,
  pupil at most 0.08 hh, low. Brows 0.30 x 0.10 hh, #F0DDC1, rounded tips, 0.05 hh clear above the lid. Chin: ONE
  mass #F0DDC1 with 9-12 stubble cuts. Head outline ink 6 px.
- DONE WHEN: front and 3/4 views show eye white below the lid at full-body size; the head's black fill is a circle
  with no straight run longer than 0.2 hh; the compare sheet's front head matches Sol's row 1 head.

**M2. Hat**
- WRONG: the crown has 3 sharp points and the brim is flat and about 1.6 heads wide: a crumpled explorer's hat.
  In state C the tape X covers the whole crown, so the hat reads white.
- DO: dented dome 0.46 hh above the brow line, ONE centre dent, round shoulders; brim 1.25 heads wide, sagging
  0.05 hh at both ends; band #3D2821. State C: crown squashed to 55 %, two tape strips 0.08 hh wide, #EEE6DB, at
  least 60 % of the crown still brown.
- DONE WHEN: the hat's black fill has no corner sharper than 90 degrees and matches Sol's row 1 hat; state C still
  reads as a brown hat.

**M3. Coat A body, sleeves, legs, patch (sleeves also on coat B)**
- WRONG: coat A is a rectangle. Sleeves are straight tubes that end in a white square cuff with a dark diamond on
  BOTH wrists. Legs are about 0.2 hh thin and cross at the ankles. The grey patch sits behind the hanging right
  mitten, so he seems to hold a tin.
- DO: pear outline, round shoulders 1.45 heads, widest at the hem; sleeves taper and round into the mitten; only
  HIS left cuff frayed (4 nicks, lining #F0DDC1), the right cuff plain coat brown. Legs each at least 0.4 hh wide,
  parallel, boots 0.52 hh. Patch #90806C 0.37 x 0.34 hh with 5 stitches, at least 0.1 hh clear of the hanging
  mitten. Body ink 6 px. Coat B: same rounded sleeves, no square cuff boxes.
- DONE WHEN: front, 3/4 and side match Sol's row 1 in black fill; no white square at either wrist; the patch and
  the mitten do not touch in the idle pose.

**M4. Slumped on the bar**
- WRONG: the head is rolled about 100 degrees, the hat is a dark slab behind it, the face is nearly upside down and
  the forearms are flat planks.
- DO: the spec pose: pitch 55, bend 20, head tilt 25 degrees, bottom 0.12 hh of the cheek flat, cheek on the right
  mitten, hat on the crown, `sleep` face with the slack open mouth about 0.2 hh wide, bubble at the nostril.
- DONE WHEN: the face is within 30 degrees of upright, one mitten shows under the cheek, the hat touches the skull,
  and the cell matches Sol's sheet row 3 right.

### `tools/svg2d/lib/crime-malloy-cast.mjs`

**C1. Fruit man: saucer skirt, short arms**
- WRONG: the apron hem is a flat white disc at hip height and the legs fold under it: he sits on a plate. Arms end
  at the hip (ARM_RATIO WARN).
- DO: apron as a cone that hangs, hem 1.5 heads wide (my spec's 1.9 caused the disc), at least 0.6 hh of drop
  visible from waist to hem, bib and pocket on top; legs straight, at least 0.3 hh of trouser below the hem. Arms
  to armcheck's ratio.
- DONE WHEN: armcheck prints no WARN for the fruit set; in black fill the hem line is not wider than 1.5 heads and
  the standing figure shows two separate legs.

**C2. Red: ears and hair**
- WRONG: in the front view both ears float about 10 px off the head. The hair has a hard straight lower edge
  across the brow, so the wave reads as a pointed cap (the spec forbids a cap).
- DO: ears overlap the skull by 0.03 hh, 0.22 hh out. Hairline as 3 scallops with sideburns to mid-ear, one shine
  stripe on the wave, no straight band; wave stays 0.45 hh.
- DONE WHEN: no background colour shows between ear and head in any view; front and 3/4 show skin between hairline
  scallops.

**C3. Small parts not built: Hershey's eyes and mirror card, insurance case**
- WRONG: Hershey Green is a cap on a green lump, no eyes. The mirror card (S42) and the insurance case (S15, S46)
  do not exist.
- DO: Hershey: a skin band 0.2 hh tall between brim and scarf with two heavy-lidded eyes and the brow line.
  Mirror card: brow line, two eyes, the brim, as specified. Case #6B4A34, two brass catches #D4A45C, 0.9 hh long,
  ink 6 px, under the insurance man's left arm.
- DONE WHEN: all three are on cast sheet B at the size of their hero shot; Hershey's eyes read at bust size 400 px.

**C4. Undertaker head ink**
- WRONG: head ink is 4 px, body and Tony are 6 px, the pale head looks thin next to them.
- DO: head, hat and moustache outline 6 px, #1F1917.
- DONE WHEN: armcheck or the measure file reports 6 px for the undertaker head.

### `tools/svg2d/lib/crime-malloy-bar.mjs`

No camera moves are asked for; `crime-malloy-barcams.mjs` stays as it is.

**B1. 3D set, cameras A1 and A2: haze instead of ink**
- WRONG: the light cone lies over the whole frame as a pale veil. Black is 0.1 % and 0.0 %, mean 30 %; Sol's frame
  is 25.1 % with solid black ink and dark corners. Beam and plank lines are thin and brown.
- DO: cone opacity at most 0.12 and only inside the cone; ink #2A1B16 at 5-6 px on every beam, plank edge, counter
  edge and prop; dark corners as in the flat.
- DONE WHEN: A1 and A2 measure mean 24-27 % and near-black at least 4 % (the flat reaches 5.0 %).

**B2. One wood palette for all cameras**
- WRONG: A1/A2 are olive-tan, A4/A7/A12 are orange-red, A12-O is 40.8 % bright. A cut between them changes rooms.
- DO: one palette from Sol's frame 0: wall plank about #6A3B20, counter top about #8A4E26, shade about #2A150C
  (all est.). A12-O: mean at most 32 %, door light stays cold.
- DONE WHEN: on `bar-cams-sheet` the wall colour in A1, A4, A7 and A12 differs by less than 10 degrees of hue and
  10 % of lightness.

**B3. Frame 0 flat: Mike's face and coat**
- WRONG: the snore bubble sits at the brow (about 590, 945), not at the nostril. The mouth is a 20 px dot. A white
  curved blade lies left of the cheek (about 250, 1150) and reads as a tusk. The coat is a pale sack with thin ink.
- DO: bubble at the nostril, right of the nose, about (620, 1020), 60 px; mouth slack open about 110 x 80 px with
  the tongue; remove the white blade, put the frayed cuff of the forearm under the cheek as in Sol; coat #5A3A24
  (est.) with 6 px ink.
- DONE WHEN: `bar-compare-S01` shows bubble, mouth and cuff where Sol has them, within 40 px.

**B4. Frame 0 flat: stove, lamp, card players**
- WRONG: the stove (about x 120-220, y 600-900) is nearly invisible under the veil. The lamp is a black shade with
  a yellow rim. All three card players stare at the camera with round eyes.
- DO: stove body about #2A1D18 (est.) with 6 px ink, 5 grate bars #F08A2A, kettle on top. Lamp shade lit orange
  about #D9772A (est.), bulb glow, cone opacity as B1. Players: lids cover the top 50 % of the eye, pupils down at
  the cards.
- DONE WHEN: stove and kettle read on the phone sheet; no player looks at the camera; near-black stays at least 5 %.

### `tools/svg2d/lib/crime-malloy-out.mjs`

**O1. S34 footprints**
- WRONG: about 11 blue ellipses with white rims, up to 100 px long: plates or stones on the snow.
- DO: 3 tracks from the lamp to Mike, 12-14 prints each, alternating left and right, 95 x 45 px near the camera
  down to 15 px at the lamp; fill about #8E9CC0 (est.), ink only on the lower edge, no white rim.
- DONE WHEN: at least 36 prints, none with a full outline, the tracks read as walked paths on the phone sheet.

**O2. S34 bucket**
- WRONG: a grey drum about 215 x 190 px at (800, 1230): no open mouth, no handle, no snow.
- DO: tipped bucket, the open mouth toward Mike as a dark ellipse about #3A3230 (est.), rim line, 2 hoops, wire
  handle arc, snow cap on the upper side, 6 px ink, body #8E99A3.
- DONE WHEN: the dark opening and the handle are visible on the phone sheet and it matches Sol's bucket.

**O3. Snow shapes (S44 sills and street, S34 mounds)**
- WRONG: S44 sill snow is white lozenges, one beside its window (about 64, 340), and the roof snow is one slab
  about 220 px long. The street slush is cream popcorn with dark outlines over the lower 40 % of the frame. S34
  has hard-edged discs, one floating at about (950, 1095).
- DO: sill snow as a cap exactly as wide as the sill, 12-18 px tall, flat base, 2-3 soft bumps on top, on the sill.
  Slush: flat low patches about #DCE3F0 (est.), ink on the lower edge only, cobbles show between them. S34: remove
  the floating disc, mounds get a soft top and no full outline.
- DONE WHEN: every sill cap touches its sill; no closed dark outline around any snow patch in S44 or S34.

**O4. S34 houses**
- WRONG: the row houses at about y 540 have domed, barrel ends.
- DO: rectangles with flat roofs, a snow cap line, 1-2 chimneys each, lit windows about #F2C45A (est.) as in Sol.
- DONE WHEN: no curved roofline in the house row.

### `tools/svg2d/lib/crime-malloy-room.mjs`

**R1. Gas lamp light**
- WRONG: the halo is a hard-edged yellow-green ellipse about 430 x 370 px at (870, 230); the floor pool is olive.
- DO: soft radial glow, centre about #D9822E (est.) to nothing at radius 200 px, no edge; floor pool about #B8752E
  (est.) with the same soft falloff; flame #FFC86A.
- DONE WHEN: halo and pool hue measure 20-32 degrees (orange), and no halo edge shows on the phone sheet.

**R2. The glass**
- WRONG: at about (770, 1470), 200 x 220 px, it is dull with a thin dark outline. It is the last thing the viewer
  must see and it does not glow.
- DO: ink 6 px #2A1B16, inner rim light #FFD9A0 at 5 px, whiskey about #C96A1E (est.), one highlight stripe, a
  warm glow of radius 60 px behind it.
- DONE WHEN: the glass is the brightest warm shape in the lower half of the frame.

**R3. Blanket and bed frame**
- WRONG: the blanket block (about x 220-490, y 730-1470) is flat light grey and brighter than everything but the
  mitten. The frame has thin ink and the rust is bright orange pills that read as lights.
- DO: blanket about #5E5258 (est.) with one fold shade; frame ink 6-7 px; rust as irregular flakes about #B8763A
  (est.), 60 % smaller.
- DONE WHEN: the mitten and the glass are the two brightest shapes; no rust mark is brighter than the lamp flame.

## Left out on purpose (not this round)

S44 light beams are grey, Sol's are gold; S44 snowfall is sparse; S34 lamp halo is pale; the E4 coat patch is a
small cream tag; Tony's knees bow outward in the front view. Mood or small, none blocks the build.

## Open questions (my default)

1. Camera A11low (S54 alt) frames only a blank wall. Default: do not use it, S54 stays on A11h.
2. Fruit man apron hem 1.5 heads instead of my spec's 1.9. Default: 1.5, the spec line is wrong.

## Count for delivery

People: 8 (Mike 4, cast 4). Sets, props and light: 11 (bar 4, out 4, room 3). Total 19.

DESIGN: FIX 19
