# Design check: Nobody touches her neck (fresh eyes, 24 Dec 2026)
Judged on the 14 sheets, the 5 paintings and 12 frames put together from the real parts at GP places (shots 1, 8, 9, 13B, 14, 18, 24, 25, 33, 34).
Numbers in front = rank by how much it hurts the film. TRIED = I drew it in a scratch copy, the number works. NOT TRIED = my estimate, look at it once.
Good, leave alone: the rooms, snow and cell, the bow, the turn 0 to 180, the mother's faces, the grip in 33, "nothing red".

## K0: Clara, scarf, grip
**1. MUST. Shot 1, frame 0 (`grip` "shot 1", "it rolls"): his arms belong to nobody.** The sheet draws them without a body. With `roots` = his shoulders they do connect, but his shoulders (y 763) lie behind the coffin rim (y 754), so the right sleeve starts as a blunt stump on the wood, and the left sleeve has a straight vertical cut where the front rim passes between its two layers.
Fix: `legend-gb-plan.mjs` COFFIN husband `[330, 590, 225]` -> `[330, 548, 205]` (director's file; shoulders come to about y 706, face free. TRIED). `legend-gb-grip.mjs` grip(), "above": the clip on `a2` cuts at wrist +-.5 k; clip along the arm instead (everything below the inner edge of the rim) or give the whole sleeve in `front`. NOT TRIED. Always pass `roots`. Let-go hands fan like a glove: POSE.open `sp` 18 -> 9.
Open: the guest's hand (GP `guestHand`) is on no sheet. It needs a sleeve from the left frame edge.

**3. MUST. Shots 24, 19, 21, 33 (`clara-key` 24, `clara-turn`): the back reads as a laced corset.** Confirmed, from behind as well as turned. Four causes: thick white zigzag edge, ribs like lacing, spine like a row of buttons, the skirt seam under the point like a peplum.
Fix, `clara-back.mjs`: `lip` width `.018 + .075` -> `.012 + .03`, colour `gown`, line `.62` -> `.4`; `jag(opR / opL)` amp `.034` -> `.016`, step 1.7 -> 2.6 (TRIED, the zigzag is gone). Ribs 5 -> 3 pairs, drop their ink line `ln(.., .5)`, keep only the shadow at opacity .6. Spine: knob size x .75, no ink, no full ring: one shadow crescent below each, fading out from the 6th on (smaller size alone TRIED: still buttons). Sitting: run two gown folds from the point of the opening down across the seam at v 2.2, no straight edge there.

**4. MUST. Shots 8-9 (`clara-steps`, `clara-key` 8-9): the scarf is a yellow block.** Confirmed: a trapezoid with a hard corner, in front of the hair, holding nothing. It is the brightest thing in the picture.
Fix, `clara-back.mjs` SC.band call + `legend-gb-scarf.mjs` band(): no `hull` for the bent neck. Draw a crescent that follows the bend: about .30 k high at the outer side of the bend, .14 k at the inner side; the lower edge sags .10 k over the shoulder line, the upper left end goes UNDER the hair (draw the outer locks after the scarf); 4 folds that all run to the inner side. No hanging end (RESULTS). NOT TRIED.

**5. MUST. Shots 8-9, 19, 24 start, 33: the hair is dreadlocks.** Confirmed, and in all back views, not only 8-9.
Fix, `clara-head.mjs` draw(): uneven widths and thin tips alone are not enough (TRIED). Draw ONE dark mass (union of the locks, one ink line outside only), inside it 25-30 fine strands of .004-.010 k in hairCL / hairCD without ink, 5-7 thin loose hairs outside the edge, the lower edge split into 6-8 pointed ends of different length (.1 to .4 k). Lock outline inside the mass: none.

**6. MUST. Shots 1 and 25 (`grip` "shot 1", "25: mother"; `clara-key` 25): she looks 50 and ill-tempered, she is 24.** In 1 she must be only a pale dead young woman, or 24 has nothing left to show; 25 has to be loved.
Fix, `clara-head.mjs`: a flag `young: 1` in EXPR.dead and EXPR.kind that leaves out the "forehead + cheek lines" and the dry-skin hatching; `hol` dead .5 -> .15, kind .62 -> .4 (all TRIED, clearly younger). `stare` keeps every line. Kind also: mouth corners up .012, no tick lines at the corners.

**7. MUST. Shot 24 end (`clara-key` "half black") and 23: a black patch, and marks like a bead necklace.** The black half is a flat cut-out: at phone size a mask, and nose and mouth are gone. The ovals have ink rings and highlights on a pale band.
Fix: `clara-head.mjs` dark fill `E.mouth, .95` -> `mix(E.mouth, D1, .35), .8` (TRIED: still dark, face whole again). `clara-neck.mjs` marks: no ink line, no lighter centre `el(.031)`, one soft-edged tone markS at .7, sizes .8 / 1.1 / 1 / .7, sitting in the fold (NOT TRIED).

**8. MUST. Shot 34, the last picture (`grip` "34: let go, cheek"): eye hollow and mouth are visible, and the cheek has a grey hole.** Spec: no eye, no mouth.
Fix, `clara-head.mjs`: fade the cheek shadows (the D1 shape at .28, .165) to 0 when |a| is over 95. One front lock from the temple over the mouth corner to the jaw; in front of it only cheek, frost and 4-5 lashes past the edge. Stop the turn at 60 if the mouth still shows. NOT TRIED.

**9. MUST. Shots 13B and 18 (`clara-front`): the scare can't be read.** 13B: hand and two locks cover the mouth, no chin, so nobody sees a head slipping. 18: the underside of the chin is a grey six-cornered plate.
Fix: `clara.mjs` catch: wrist `hp(s * .36, .56)` -> `hp(s * .5, .66)`, so the palm lies on the jaw and the mouth stays free; veil locks 60-63 off the lower face while catch > 0. `clara-head.mjs` `bk1`: a round U (width .40 at the jaw, .26 at the neck), D1 at .55, no line at the lower edge. NOT TRIED.

**10. MUST. Shots 13B-18 (`clara-front`): sleeves are tubes, forearms sausages, cuffs black claws.** Confirmed. Long sleeves are right (RESULTS), bare arms are not.
Fix: `legend-gb-grip.mjs` arm() / bentArm() and the widths in `clara.mjs`: `[.18, .155, .135]` -> `[.19, .125, .15]` (narrow elbow, wider hem); 3 folds that meet in the elbow, 2 hanging folds under the forearm. Torn hem: 3-4 uneven rags instead of 8 even teeth, filled with gown shadow, never ink. NOT TRIED.

## K1: people
**11. MUST. Shots 7, 11, 16, 28 (`people-sheet`, `people-poses`): square shoulders, arms to the knees.** Confirmed, worst on mother and sheriff; in 16 the girl's arms hang like an ape's.
Fix, `base/people/greenbrier.mjs` PROPS (sw / ua / fa / hand): mother .45 / .82 / .72 / .40, husband .44 / .96 / .85 / .44, sheriff .58 / .92 / .80 / .46, girl .33 / .82 / .73 / .38. BODY shoulder rings (the 1.02-1.05 and 1.12-1.14 rows): mother .43 / .29, husband .42 / .27, sheriff .55 / .37. TRIED, much closer to people-v1. Then two poses need care: 28 her raised fist misses by 55 px (lower `fist` to about y 700), and the nightgown sheet pose needs its hands nearer. In 16 give the girl hands: both on her apron front.

**12. MUST. Shots 15, 16, 28 (`people-sheet` girl and bride): she looks 45.** Confirmed for the lines. (DESIGN says about 20.) **The missing hood is DROPPED:** RESULTS says the scarf goes round the neck, never over the head.
Fix, `gb-heads.mjs`, the function with the nose-to-mouth lines: `c` x .3 when `G.age < .1` (TRIED); no crow's feet for her except in "laugh"; no shadow line under the lower lip.

**15. NICE. Shots 7, 29 (`heads-1` husband 85, mother 85, girl 85): from the side the hair is a helmet with a flat lower edge.** Fix, `gb-heads.mjs` hair `parting`: hem at -180 / -128 from .16 / .14 to .08 / .06, more `nape`; show the ear.

## R1: sets, props
**2. MUST. Shot 1 (`rooms-1` COFFIN with people in it): one candle stands in front of his mouth, one in front of the mother's handkerchief.** Only visible in the finished frame, and it is the thumbnail.
Fix, `legend-gb-rooms.mjs` VIEWS.COFFIN, Q[2] and Q[3]: `[286, 754, 96, 25]`, `[794, 754, 90, 24]` -> on the window sill `[628, 468, 64, 17]`, `[800, 468, 56, 16]`, drawn in `back`, behind the guests. Place TRIED: both faces are free, still six candles.

**13. MUST. Shots 8-9 and 13B-18: the light ignores her.** 8-9: no shadow under her feet, she floats (the painting has a long one). 13B-18: the moon ray lies over her black face and turns it grey.
Fix, `legend-gb-rooms.mjs`: BED takes `shadow: { x, feet, k }` and draws in `back` a contact oval (.55 k x .10 k) plus a long hard shadow to the lower left, floorD at .6. FRONT: move `ray` from `light` to `back`. NOT TRIED.

**14. MUST. Shot 10 (`rooms-2` UNDER sink = 1): the big shadow reads as a handbag or a padlock.** The arm over the head makes a handle with a hole in it.
Fix, VIEWS.UNDER: leave out the 104 px arm line. One sitting shape: broad back, sloping shoulders, the head hung sideways on a visible thin neck, hair to the mattress. NOT TRIED.

DESIGN: FIX 15 (14 MUST, 1 NICE)
