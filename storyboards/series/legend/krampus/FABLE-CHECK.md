# Krampus: Fable's design check (the one round, 3 Dec 2026)

Checked: the three Sol target sheets, frame0-full-v1, the five creature sheets, the seven people sheets (line-up, turn,
faces, poses, hands, light, phone), sets-sheet, sets-phone, props-sheet, against Tiktik v3 (held face, frame 0), the
Lechuza final sheet, DESIGN-PEOPLE, DESIGN-SETS, STORY v2, the brief and the guide.
Sizes are read by eye off the sheets (about +-10 %); the director's measuring pass confirms them on the PNGs.
Units: cm on the figure, px at 1080x1920 in a shot. Owners: CREATURE = `legend-krampus-beast.mjs`, PEOPLE =
`legend-krampus.mjs`, SETS = `legend-krampus-sets.mjs`.

**Verdict.** Sets and light are close. The people are one fix round from the bar. The creature is not Sol's creature
yet: at phone size a stranger says "a crow with a waste bin on a ladder" (frame 0), "a hairy box on four posts"
(crouch), "an owl mask" (front face), "a hedgehog with a backpack" (head turn). None of Sol's reads (a starved, hunched
goat-beast with long living arms under a wet fur mantle) is there.

**Why v1 is sticks and boxes next to Sol's sheets**

| Part | v1 | Sol | Item |
|---|---|---|---|
| Limbs | straight strips of one width (arm 7, leg 5-6), a stripe parallel to the edge, hinge corners | one tapering outline per limb (arm 10.5 to 5), bony elbow and hock, never straight | 1 |
| Mantle | a rectangle with a ruler-straight top at shoulder height, triangles at right angles to its edge, ONE closed neon rim line | a haystack on a hump: domed top, locks hanging world-down in clumps, rim only on lock tips | 2, 3 |
| Front face | a flat lavender trapezoid, two round ringed eyes on bare skin, propeller ears | a long hourglass skull, the eyes sunk in the black forelock, ridge, nose pad, lip lines | 4 |
| Chain | 13-16 long links with a double outline, plumb down the centre over the tongue, on back views too | 11.5-12.5 long, single edge, beside the tongue, lying on the ground | 7 |

## BLOCKING

**1. Limbs are planks.** Owner CREATURE. Breaks A4.2, A2 (four-legged animal), A14 "jointed puppet".
- Where: creature-turnaround-v1 (all 8 cells), creature-poses-v1 (all 10), frame0-full-v1 (arm x 600-720, y 720-960;
  legs x 680-880, y 1000-1160).
- Wrong: every segment is a straight strip of one width with a pale stripe parallel to its edge. The arms are vertical
  poles that start at the mantle's top corners (head-turn strip: at the top of the hump). The legs are two rulers on a
  rivet. Cause: section 6 gave one thickness per limb ("7 thick, wrist 5", "shank 6 thick"); the profiles below
  replace those two numbers.
- Fix: ONE closed curved outline per whole limb (shoulder to claw tips, stifle to hoof); no seam, cap or disc at a joint.
  - Arm widths: 10.5 at the top (the root is hidden under the mid fur tier at 0.7-0.75 of hump height, never a visible
    end), 7 above the elbow, the elbow a bony point 2.5 proud on the back contour (8.5 across), forearm belly 9 at 25 %
    of its length, wrist 5, a wrist knob 6 on the thumb side.
  - The elbow is never under 15 deg of bend, hanging included; the two arms differ by 8 deg or more.
  - Leg: shank 11 under the skirt down to 5.5 above the hock; the hock a sharp point 4 proud to the BACK (angle
    115-130 deg standing, 95 in the hall stoop) with a tuft of 3 blades 8-12 long; cannon 5 to 4.5; fetlock knob 6.5
    under a cuff of 5 blades 8 high.
  - Shade `#6f649c`: one crescent on the back or under side, 35 % of the width, following the contour; 2 sinew lines
    1 unit on the forearm, one crease at elbow and hock. No stripe parallel to an edge.

**2. The mantle is a box with a neon outline, the locks are spikes.** Owner CREATURE. Breaks A2 (fur: "never a row of
straight spikes"), A14 "hedgehog"; the closed rim line is NEW.
- Where: turnaround front and back (flat top, about 95 wide), side and hall stoop (a slanted slab), stalk (a brick: a
  hairbrush), crouch (a trapezoid tent), head-turn strip (a rounded shield with an orange U line: a beetle shell).
- Fix, silhouette: top contour an arc (front view: chord 56 at shoulder height, rise 16; side view: one curve from the
  rump over the hump and down the neck), widest 84 at elbow height, 66 at the hem, one shoulder 4 higher. No straight
  run over 12 on the fur outline.
- Fix, locks: blades with two curved edges (outer convex, inner concave), 10-28 long, 3-5 at the root, sharp tip,
  hanging WORLD-DOWN within 20 deg in every stance (tips at the sides may splay 30 deg). Clumps of 3 (24 / 16 / 11)
  every 12-16, neighbours overlapping 30 %. Three tiers, each ONE filled shape `#2b1838`: mane to 0.75 of hump height,
  mid to 0.6, hem to 0.5; a shade band `#1f1029` 4 high under each tier's hem. Lock strokes `#40265a` 1 unit, curved
  with the lock, on every 2nd-3rd lock over 30-85 % of its length.
- Fix, rim: only the tip third of every 2nd lock on the lit side, plus dashes 8-14 long with gaps 6-10 along the hump.
  Never a closed line, never on the shadow side, one rim colour per shot (the smile cell has cyan and orange at once).

**3. Every stance is the same box on four posts.** Owner CREATURE. Breaks A2, A4.7, A14.
- Lane walk (9, 14, 16, 41): v1 = a table under a cloth. As Sol A top row, side view: the hump (214) 35 ahead of the
  hips, the crown (190) 45 ahead of the hump, the nose about 105 ahead of the hooves, the arms hanging 15 ahead of the
  chest, the hock at h 45 and 20 behind the hoof. Front view: arms outside the mantle from the elbow down, shanks
  angled in (knees 34 apart, hooves 43).
- Crouch (33-37, 12 s of film): v1 = a flat-topped tent, legs as table legs at the outer corners, arms as bent pipes.
  As Sol C bottom, drawn back to front: basket (item 6); mane dome (hump 137, 70 wide); two haunches = fur wedges 24
  thick from the hips (h 45, 30 apart) UP and OUT to the knees (h 80, 140 apart) with skirt blades under them; bare
  shanks from each knee down to the hooves (150 apart), hocks pointing away, tufts showing; chest with 4 rib strokes
  per side; arms as two tapering columns, elbows turned out 15 deg, hands 55 apart; the head in front of the chest
  (crown 118, eyes 106, nose 81). The read: two knees beside the ribs, two arms between them.
- Stalk and run (28, 30-32): v1 = a brick with a bucket on it and pipe arms out sideways (a crab). As Sol A bottom:
  the back a slope from the hump (62) to the hips (38), belly fringe hanging, elbows pointing BACK, forearms raking
  forward, hands 70 ahead of the shoulders. Shot 28 comes at camera 30 deg off axis, never dead frontal; head 30 % of
  frame width at its end.

**4. Front and 3/4 face: a lavender box with owl eyes.** Owner CREATURE. Breaks the brief ("scary by design", never
charming), A6 (one face at every angle); eye spacing at distance is NEW.
- Where: creature-face-v1 rows 2-3; the front, 3/4 and crouch cells. The film's line is "It wasn't a mask."
- Wrong: a flat trapezoid plate; the yellow disc is half the pit (section 6: 1.2 in 5), with a dark ring and a visible
  pupil, sitting ON bare skin; no ridge, nostrils or mouth from the front; ears = straight level spikes. In 3/4 a
  shovel with both eyes full-on and the teeth as a zip down one edge.
- Fix (head at pitch 70):
  - outline an hourglass: 18 at the eye line, 12.5 at 40 % down, 11 at the nose, end rounded r 5, curved edges.
  - upper half black: forelock from crown to eye line, 5-6 blades, the middle one to 4 below the eye line, cheek
    blades to 8 below at each side. The eyes sit IN the black.
  - eye: pit 6.5 x 3.5, slanted 20 deg (outer corner up), inner corner pointed, no outline on its upper edge; ONE
    dot 1.2 `#ffd83a`, no ring, no visible pupil, halo r 2.5 at 0.25. Pinpoint rule kept.
  - one shade plane `#6f649c` down the side of the nasal ridge away from the light, a shade wedge under each
    cheekbone, 5 crack lines 1 unit.
  - nose pad: a dark heart 7 x 4 wrapping the tip, 2 slit nostrils 3 x 1 at 30 deg.
  - mouth: both lip lines seen from the front, from under the pad out and back along the muzzle sides to under the
    eyes (an inverted V); needle tips over them when the lips part.
  - ears: a leaf 22 x 8, widest at 40 %, drooping 10 deg, inner leaf `#a88cb8`, root hidden in cheek fur.
  - 3/4: two planes meeting on the ridge (top = fill, near cheek = shade); far eye 60 % wide and cut by the ridge;
    lip line on the near plane for the full 26, on the far side the first 6; far ear 60 %.
  - far away (9, 16, 41): dots 8 px, centres never under 24 px apart (at true scale they merge on any figure under
    440 px tall).

**5. Profile head, the hero of shot 21: a spiky star with a small wedge.** Owner CREATURE. Breaks A2, A9 (name every
shape), A1.
- Where: creature-face-v1 row 1; hall-stoop cells.
- Wrong: spikes radiate up, forward and back (a ruff); bare skin is about 30 % of the head length; the beard is 8
  equal parallel strips with flat tops (a comb); the teeth are one white zigzag band (a zip); the tongue is a red bar
  with parallel sides (a ruler; in frame 0 a red pencil); the horn root ends in a round cap lying on the ear and
  forehead (a sausage); orange rim ticks float off the outline; the collar is not in the picture.
- Fix:
  - bare skin from 2 behind the eye to the nose tip and along the whole jaw (55 % of the 40 or more); forelock only
    above the eye line; every lock tip within 35 deg of world-down or lying back along the neck.
  - beard: 8-10 blades rooted along 18 of jaw and throat, lengths 18, 27, 15, 30, 22, 16, 25, 19 (seeded), 1.5-2.5
    wide, curved, pointed, overlapping in pairs.
  - teeth: separate needles 1 wide, 2-3 long, gaps 0.5-1.5, uneven, under a gum strip `#b0203a` 1.2 high.
  - tongue: leaves behind the lower front teeth (root hidden 2), 4.5 wide at 20 % of its length, tapering to 1.5, a
    round tip, edges slightly convex, straight and plumb; stripe `#f06a6a` 1 wide over the upper 70 %; one drop.
  - horn: 9 at the root, buried under 3 forelock blades, tapering evenly to 1.5; 15 ridge bumps 1.2 high that BREAK
    the front outline; the far horn 6 behind and 15 % darker.
  - collar band 8 high in view for 22 or more between jaw and mane, with clasp and ring.
  - shot 21 framing: head 430 px nose to nape (40 % of width), eye at y 800-900, the horn-on-beam contact inside the
    frame at y 520 or lower. creature-phone cell 4 shows the whole stooped body instead.

**6. The basket is a waste bin worn as a hat.** Owner CREATURE. Breaks A2 (naming parts), A1 (6 px lines); new A14
row "a crown, a chef's hat, a birdcage = a basket standing on the shoulders".
- Where: every cell; frame 0 x 630-800, y 530-730.
- Wrong: an upright tube standing ON the shoulder line (front views: straight above the head, about 45 of it
  showing); hair-thin vertical grid lines; a rim of white pearls; a dome of thin arcs.
- Fix: on the BACK, foot at mid-back, axis tilted 25 deg backward, the hump hides its lower 80 %. Front and crouch
  views: 12 of rim and withies at most above the hump (true front: between the horns; crouch: as Sol C bottom). Weave:
  6 bands 7 high over 7 stakes 4 wide, drawn as offset rows of rounded "over" tiles `#9a7486` (lower third `#6a4a60`)
  with gaps `#3a2440` 1.5 wide, taper 52 to 38; no line under 6 px in shot 23. Ice: 10 lumps 4-5 across with flat
  bottoms on the hoop, in 3 groups, underside `#a8c8f0`; 3 icicles 6-10. Withies: 4-5, 1.5 thick, tapering.

**7. Chain and collar on the body.** Owner CREATURE. Breaks B8 (layer order), A9, section 6 sizes.
- Size verdict: links read about 13 x 9 on the turnaround and about 16 long in frame 0 (end ring about 20), against
  11 x 7 and ring 16 in section 6; Sol's three sheets measure 11.5-12.5. Each link has an ink line outside AND inside,
  so the iron reads 3.5-4 thick. It looks bigger still because a link is wider than v1's arm. Build to section 6:
  11 x 7, iron 2 including its line (ink 0.5 on the outer edge only, the hole shows what is behind it), ring 16. After
  item 1 a link is 0.8 of the forearm belly, as on Sol's sheets.
- Route: v1 hangs a plumb column of rings down the dead centre of the front, crouch and lunge views, over the tongue
  (a zip, and the brightest thing on the figure). Fix: in front views the clasp and throat ring sit 12 to one side of
  the head's centre line (Sol C bottom) so chain and tongue never overlap; from the ring 4-6 links plumb, then it LIES
  on the ground in an S back between the hooves.
- Back views (turnaround back, hall stoop back, shot 16 cell, head-turn f0-f7): v1 draws the ring and clasp on the
  nape or the near shoulder, the chain down the back, and the tongue through the body. Fix: from behind no ring, no
  clasp, no tongue; only the trailing chain on the floor.
- Collar: band 8 high with its star rust spots visible in every front, 3/4 and side view (v1: a small orange hook).

**8. Head turn (27, 16): a pop, and no neck.** Owner CREATURE. Breaks B7, A1, "never glitchy".
- Where: creature-headturn-strip-v1.
- Wrong: between f8 (yaw 107) and f9 (120) two thick rim-lit arcs become two thin upright spikes, about 40 % shorter;
  the ears appear at f9 and are gone by f13; the head stays on one spot and flips; the near arm is a pole from the top
  of the hump; the head is about 1/8 of the figure.
- Fix: one pair of horns, 85 along the curve at every yaw, whose shape changes evenly: full arcs at 90, the sweep-back
  at 70 % at 135 and 55 % at 180, tips 24 apart; no change over 8 % of horn length between two neighbouring frames at
  30 fps. The head centre travels 22 out past the near shoulder between yaw 45 and 135 (the neck swings), then
  settles beside the basket. Throat: 2 spiral fold lines at 90, 4 at 180, `#40265a` 1 unit. Ears on screen at every
  yaw. Shot 27 framing: hump to belly fringe; at 180 the head 300 px nose to nape or more, eye dots 12 px.

**9. Frame 0: where the creature is.** Owner CREATURE (pose) + SETS (placement, banister layer). Breaks A3 (layer
order), A11, B8.
- Where: frame0-full-v1.png. Items 1-7 apply first.
- (a) Head, horn and tongue cross the wall post (x 495-530) into Resi's room and cover her door: it is in two rooms at
  once. Fix: the whole creature inside the stairwell, x 540-960 (v1: 410-890); trunk at 55 deg as the Climb stance
  says (v1 about 40), hips over the hooves; nose tip at x 545-560, y 800; the door (x 400-490) clear.
- (b) It perches ON the handrail: the hooves (y 1080, 1160) sit on the rail line. Fix: hooves on treads 3 and 5 below
  the landing; the near banister (rail and balusters) is drawn IN FRONT of hooves, cannons and hocks; hands over the
  rail 2 and 4 treads below the newel, claws hooked toward camera, thumb behind the rail.
- (c) The chain follows the rail in a straight diagonal of equal rings: the banister reads as made of chain. Fix:
  plumb from the throat ring to the tread under the hands, then down the TREADS, 2 links flat per tread, sagging over
  each nosing; the end ring flat on the ground floor, 60 px clear of the wall.
- (d) Size: keep 620-660 px horn top to lower hoof (32-34 %), eye y 785, top at y 520 or lower.

**10. One source per prop (director note 9: confirmed, rule changed; merges note 5).** Owner: all three. Breaks B3
(the chain is orange in shot 1 and dark grey in shot 3), A10 (props sheet); the owner rule is NEW.
- Rule: a prop is drawn by the lib of whoever OWNS it in the story, wherever it lies; the others use that drawing.

| Prop | Source that wins | Size and colour | Goes |
|---|---|---|---|
| Krampus chain, end ring | CREATURE | links 11 x 7, iron 2, ring 16, 320 long, `#d47a2c` / `#9a4c22` | SETS chain (6 x 4, `#3a3440`) in sets 1, 3, 8, 10 and props cell 1; the grey chain in Resi's hands |
| Collar, worn and open (39) | CREATURE | band 8, `#a85c38`, star spots, clasp, T-bar on a 5-link keeper | SETS dark horseshoe (props cell 9) |
| Kraxe, rusty bells, mitten | CREATURE | 55 tall `#9a7486`; 3 ROUND bells 8 across `#e0872c`; mitten 16 x 11 `#d8263c`, cream fleece cuff, no snowflake | SETS golden basket, black-green cowbell, snowflake mitten (props cells 4, 5) |
| Hoof and hoofprints | CREATURE hoof, SETS prints made from it | two toes 12 long, cleft 1.2, stride 60; prints as hollows (shade on the moon side, lit far rim) | pink ovals (set 8 morning) |
| Nikolaus's two chains, rings | PEOPLE | links 4 x 2.6, `#cfd6e4`, ring 9 | |
| Crozier | PEOPLE | 196, crook 16 | SETS staff 150 with a spiral disc (a lollipop) |
| Golden book | PEOPLE | 30 x 22 x 5, `#f2b632` / `#c98a1e` | SETS red leather book |
| Costume cowbells, rod A, basket B, masks | PEOPLE | 14 x 11 brass; 9 twigs, 70; honey wicker 40 x 34 | SETS brass bell, the ribboned costume rod |
| Plaster | PEOPLE | blue X `#3f4fd8`, cream pad | SETS beige plaster `#f0c8a0` (skin colour: not there) |
| Resi's amber blanket and cape | PEOPLE | 120 x 90, `#ffb347`, 2 magenta stripes per end | |
| Beds, pillows, red-check duvet (a 30 cm band under the amber blanket, as Sol B), Fini's quilt, the parents' duvet | SETS colours and pattern; the mound and hem outline from PEOPLE | | "stand-in quilt" slabs |
| Gold Rute, wreath, shards and ring, newel cowbell, stove, Fini's drawing, rabbit | SETS | as DESIGN-SETS | |

- Chains lying in sets 3 and 10 (note 5): stacked rings because the chain runs straight along the view axis. Lay the
  CREATURE chain in an S at 30-40 deg to the axis, 6-8 links readable, the END RING nearest and biggest (shot 3:
  240 px across; shot 42: 300 px at `chainIn` 0.9). Set 8: iron 9 px wide or more, not a dotted black line.
- Props sheet v2: each prop once, from its owner.

**11. People: plank limbs, one stiff A-pose, no true 3/4 (director note 6: confirmed).** Owner PEOPLE. Breaks A4.2,
A4.3, A4.7, A14.
- Where: people-lineup, people-turn, people-poses.
- Fix, sleeves: one outline from the shoulder curve to the cuff, tapering. Resi 5.2 to 4.2 (elbow) to 3.6 (cuff);
  Fini 4.6, 3.8, 3.3; Mama 7, 5.6, 4.8; Papa 8, 6.5, 5.5. No shoulder ball (Papa, Mama, Nikolaus, both costumes have
  one), no elbow disc: a bend with 2 crease lines.
- Trousers: Resi 8.5 at the thigh to 6 at the ankle, Papa 13 to 9.5, a knee crease, legs 3-4 apart.
- Standing: weight on one leg (hips shifted 2 for the children, 3 for adults), the free knee bent 8 deg, shoulders
  tilted 3 deg the other way, arms differing by 10 deg, head turned 15-30 deg.
- Turnaround: the "3q" column is the front view again. Far shoulder 70 % of the near one, chest turned 30-40 deg.
- Resi from behind has ONE centre plait (Mama's): two plaits, roots 8 apart behind the ears, 20 long.
- Costume masks in side view are a flat red beak: 12 deep, with brow ridge, hooked nose 6, jaw and tongue flap.
- Line: the head outline is about twice the body line: one weight (3 px on a 600 px figure).

**12. Sleepers: a head beside a slab (merges director note 4).** Owner PEOPLE (cloth colours SETS). Breaks A5.1-5.6,
A12, A14 "head on a plate".
- Where: poses "Resi bed 1,5", "Resi bed 2", "Fini 24", "Mama 35"; people-phone cell 8; frame 0 (Resi is a grey
  capsule, so frame 0 cannot pass yet).
- Wrong: the standing head turned about 90 deg next to a rounded slab with a coloured disc (a head by a tombstone, a
  balloon on a stalk).
- Fix in A5's order: pillow dented; head sunk 30 %, tilted 20 deg (never over 25 in frame); neck and collar drawn
  BEHIND the cover; hem a soft U 0.55 head wide and 0.07 deep; shoulders lift the cover 7; mound 8-12 high with a lit
  and a shade side (Fini's 95 long); stripes bend 15-40 px over it. Camera at pillow height, 3/4.
- Head widths: shot 2 650 px (close on the eyes), shot 24 220 px, shot 35 330 px, frame 0 110 px with pillow, plaits
  and amber cover as three clear colour shapes.

**13. Faces: everyone smiles, nobody is afraid.** Owner PEOPLE. Breaks A6 (fear is never a smile; numbers; heads must
differ at phone size), A9.
- Where: people-faces-v1. Numbers on a 450 px head.
- Resi 12 reads as a happy grin: pupils 14 px down and to her left, lids 0.8, inner brow ends up 10 px, mouth a line
  45 px with corners 5 px DOWN, an upper-teeth edge 28 x 7 px on the lower lip, blush kept.
- Resi 26 (she shouts it) has a small heart pout and calm brows: inner brow ends up 12 px, 7 px of white above the
  iris, open oval 60 x 46 px.
- Resi 30 (its face 8 cm away) tilts her head and smirks: head pulled back 10 deg, no tilt, 8 px of white above the
  iris, clenched teeth = a rounded bar 54 x 20 px with one tooth line, corners level or 6 px down.
- Resi 33, 36: a pressed line 40 px, corners 3 px down. 37: slack, parted 14 x 6 px.
- Fini 8 looks aside with a pout: both pupils 10 px inward (crossed on the mask), white all round, brows up 14 px,
  mouth 70 x 55 px. Fini 11: keep the wavy lip, remove the zigzag at his eye corner.
- Papa 38: open 50 x 35 px, white above the iris.
- All: the resting mouth is a flat line. An open mouth is an oval, never the dark heart (lipstick on a child, on Fini
  and on Papa); lips `#8a4a44`. The winged upper-lid line stays on Mama only.
- Papa reads as a tall woman in a blazer: hair cap ending ABOVE the ears with a 2 cm sideburn and one receding corner;
  brows 1.2 thick and straight; jaw 15 wide with a flat chin 6; neck 9 (Mama 6.5); cardigan open, to h 85, wider at
  the hem than at the chest.
- Fini: the bowl cap bulges at ear height (ear muffs): one even curve ending at mid-ear, lobes below it.

**14. Acting poses are the standing figure tilted or shortened.** Owner PEOPLE. Breaks A4.6, A4.7, A7, A14.
- 33-37 "seated" reads as standing on short legs: 3/4 view, thighs 0.38 of standing length, knees 22 ahead of the
  hips, a lap with the fists ON it, socks flat on the lower step with a contact shadow, the cape bulging over the
  knees. The same pose from 3/4 behind for the reverse angle (item 17), both plaits down the back.
- 38 is drawn in a bed: she sleeps SITTING against the door post: trunk leaning 20 deg onto it, head resting on it
  tilted 25 deg, knees up, the wrapped fist on her knees, frost on the fringe.
- 29: down on the right knee, left foot flat, both hands on the ring on the floor, back curved.
- 30-31: v1 turns the whole figure 25 deg about its feet (a falling board): feet 35 apart, front leg straight, back
  knee bent 40 deg, hips 12 behind the feet, trunk 25 deg back, arms straight to the chain, chin down.
- 13, 17, 19: kneeling on the bench, shins on it, soles to camera, 3/4 back.
- 6 (people-phone cell 1): both children stand facing camera and smile: Resi half across Fini leaning back 8 deg, his
  one eye and fringe round her hip.
- 8 (cell 3): a costume torso with hands on hips and half of Fini behind an elbow. Draw the profile two-shot that
  shot 30 mirrors: A from screen-left leaning 25 deg, mask 450 px tall in profile, 70 px from Fini's nose, Fini's
  head 300 px wide, leaning back 10 deg, the chain taut from A's collar to the upper left edge.
- Cape: a trapezoid 75 wide with level stripes reads as a second costume (a poncho dress): hem 42-46 wide, hanging
  BEHIND the shoulders, two front edges 6 wide falling from the knot, 3 fold wedges, stripes bending 15 px.

**15. Costume Krampuses: boxy robots in chain mail (director note 7: confirmed).** Owner PEOPLE. Breaks A4.2, A7,
A14.
- Fix: the suit outline scalloped in ROUND tufts (bumps 5-7 wide, 2 deep) on shoulders, sleeves, hem and legs; hem
  ragged at h 85-92; sleeves 13 thick; legs in fur 17 to 13 (v1: bare trouser tubes); a hood ruff 6 round the mask.
  Inside: 12-16 scattered tuft arcs per torso, not a grid of scales. Jeans, sneakers, straps, zip and eye holes stay.
- Shot 6 lunge: v1 = one hand behind the head (a wave): torso 25 deg forward, BOTH arms up and forward, mitts open at
  head height, the lead sneaker 40 ahead, bells swung 30 deg.
- Mask pushed up (13): the leather tongue hangs over his nose (a clown nose): it lies back on the mask.

**16. Frame 0, the set (director note 1: confirmed; note 2: changed).** Owner SETS. Breaks A8 (pool), A1 (nothing
secondary brighter than the subject), A10.
- Note 1: one pool per source, soft radial, 4 stops or more, no edge. The hall night-light `#ff9a30`, r 250, with its
  fixture VISIBLE within 200 px of the horn tops (v1: hidden behind the basket), falling to a wall of `#5a4696`; the
  lower stairwell flat `#4a3a8a`, no second blob; nowhere darker than `#4a2f7a` behind the creature. Resi's lamp
  `#ffb040`, r 250, 2:1.
- Note 2: do not cut the stube open in warm light. A third lit room under the action outshines the threat, and Sol B,
  the composition the producer saw, keeps the wall. Instead: take the tiled stove out of the crawl space (y 1700-1840:
  a bathtub under the house and the brightest patch in the frame); keep the lit window at `#e0903a` with the stove's
  rounded cornice and the wreath candle as silhouettes in its panes, shutters and a snow sill; break the wall with log
  ends at the corner, the carved balcony rail at the upper floor edge and a firewood stack.
- Roof: snow cap 60 px with a wavy edge and 8 icicles (v1: a 20 px band); pines on both sides up to y 1100.

**17. Set 8, the front step (33-39): the film's longest scene has no view of the face.** Owner SETS (poses CREATURE,
PEOPLE). Breaks A1, A3, A8, A10 (one plan for the house).
- Wrong: a one-storey hut (frame 0 is a two-storey farmhouse); one camera from the yard, in which the crouched Krampus
  is about 22 % of frame height in the lower right corner, dark fur on a dark woodpile; 34-37 need its mouth.
- Fix, house: the ground floor of the frame-0 house: door 195 high, 3 stone steps, the balcony underside across the
  top of the frame.
- WIDE (33, 38): the creature 3/4 from behind in the left foreground, 560 px tall or more, x 80-620, on moonlit snow
  `#c8b8f0`, steam catching the door light; the woodpile behind it under a snow cap; Resi 300 px on the step inside
  the warm door spill; 60 px margins.
- REVERSE (34, 36, 37) = Sol C bottom: Krampus crouch 780-820 px tall (basket rim to snow), about 730 px hoof to hoof,
  centred x 400, eyes at y 880-940, pale snow behind its whole outline, moon over the pines; Resi seated 3/4 from
  behind at lower right, 460 px tall, head 140 px wide; the chain from her fists across the snow to the throat ring.
- CLOSE (35, and 36 when the smile shuts): its head 3/4 front, 600 px nose to nape, lip line 390 px, eyes at y
  800-880.
- 39: the open collar 220 px or more, 3 hoofprints leaving by the top of the frame.

**18. Set 7, window and lane (13-19) (director note 3: confirmed).** Owner SETS. Breaks A1, A8, A9, A14.
- Wrong: the wiped circle is about 300 px, so the procession is 90-120 px and the third Krampus 160-250 px; shot 16's
  too-far head turn (2 s, silent) cannot read. The frost is thin white cobweb lines over a pale daytime village: a
  cracked window by day with a dark porthole.
- Fix: two states. `wipe` (13): circle 560 px across at y 760-1320, her cuff in frame. `through` (14-16, 18): the
  camera is inside the circle, its frosted rim in the frame corners only (15 % of the area at most); procession
  figures 300 px with their two chains as bright 7 px lines `#cfd6e4`; the third one 640 px in 14 and 900 px in 16
  (head 170 px, eye dots 10 px); its groove 9 px wide.
- Frost: opaque haze `#c8b8f0` to `#9a86d0`, fern crystals in 6-9 px strokes, nothing visible through it.
- `down` (19): from the window, 4 m up, pitched 55 deg: snow yard `#c8b8f0`, the porch roof edge and the lit front
  step across y 1500-1800 with warm spill `#ffb040`, one lantern, the groove 9-12 px with a shade edge curving from
  the lane at the top right to the step. Nothing else.

**19. Asked for by step 3 and not on any sheet, so not passed.** Owner: the director, with all three libs. Breaks
A12, A13.
- The held moment (30-31) at full size: Resi's head 290 px wide, gap 110 px, its head 550 px nose to nape (the mane
  leaves by the frame edge), both eye lines at y 780 or lower, both faces inside the lamp pool.
- Frame 0 with Resi in it, and its strip 0-2.5 s at 12 fps: the lower hand lifts at 0.4 s and travels 150 px or more
  by 1.8 s; that hand is the one motion onset (her eyes are under 10 px here).
- Shot 4's hoof (item 26), shot 23 (mitten 220 px on the foreground basket), the people standing, sitting and lying
  IN the sets (2, 6, 12, 17, 26, 33), a 12 fps strip of every hold over 1 s.
- The measured line under each hero still: subject height in px and %, eye y, mean luminance, near-black share.
  people-phone labels "shot 7: fist 60 % wide"; the fist on it is about 20 %.

## FIX, not blocking

**20. Creature hands and hooves.** Owner CREATURE. Breaks A4.5, A8 (contact). v1's hand is a rounded mitt with four
4 cm hooks (a glove). Section 6: palm 14 x 13, thumb, 3 lobes 7 long inside the palm outline, each with ONE hooked
claw 11 long, 3 at the base, hooked 40 deg, `#1c1026`; wrist 5; the whole hand 32. A planted hand (crouch, climb, the
door handle in 22-23) lies flat with a 60 x 18 px contact shadow. Hooves: two toes with the 1.2 cleft showing from
the front and in 3/4 (v1: one black block).

**21. Resi's hands on the chain.** Owner PEOPLE (the chain from CREATURE, item 10). Breaks A4.5, B2.
- Hc cell shows the cape knot, not two fists; Hw is a ball of grey links beside the hand (a handful of paperclips).
- Hc: two fists stacked, thumbs wrapped, 1 link between them, 1 link and the 16 ring hanging under the lower fist,
  the chain leaving the upper fist in a straight line to the creature.
- Hw: the fist closed ON the chain; 2 parallel diagonal bands of 3 links across the back of the hand; the chain
  enters under the little finger, the ring end hangs 2 links below the thumb side.
- 32 close: 3 links across the blue X, lobes half open, frame 75 cm wide at most (one link about 160 px).
- Wrapped fist: the two blue tabs sit ON the fist's outline (little-finger edge and thumb web), 2 x 2, cut by the
  edge. Two free outlined squares read as buttons.

**22. Nikolaus (director note 8: confirmed, lens 4.6 is the diameter).** Owner PEOPLE. Breaks A7, A1, A4.7, B12.
- Five cells share one pose with both hands on the hips: give 6, 7, 8, 10 and 13 their own arms as section 4 says.
- The two chains are 40 cm key rings: each runs to its collar, 220 long, sagging 15.
- Shot 7: the fist is a frilly blob in the top left corner. Fist 650 px wide, centred, y 900-1100, thumb across, both
  rings inside it, the chains leaving side by side to screen right.
- The book is a gold plate on his chest: under the LEFT upper arm, spine forward, 60 % covered by the forearm.
- Page lines: broken uneven scribble, not rows of equal dashes.

**23. Light on people: rim as piping, night skin in the monster's hue.** Owner PEOPLE. Breaks A8; the skin hue is NEW.
- Where: people-light-v1, hall and snow columns; people-phone.
- The rim is one unbroken amber or cyan line down every sleeve and trouser edge (tracksuit piping; Papa's stripes
  turn orange). Fix: a sliver 1.2 wide, tapering at both ends, shoulder to elbow and hip to knee on the lit side only,
  coloured 60 % from the cloth toward the rim colour; patterns never take the rim.
- NIGHT skin `#cdbfe0` / `#a394c8` is the Krampus's lavender (`#9a8fc2`): in 30-31 the two faces share a hue. Use
  `#dcc0cc` / `#b596b4`, and in the held moment light her lamp side `#f0c0a0`.

**24. Shot 9, the viewer-only plant (set 6 `door`).** Owner SETS (silhouette from CREATURE). Breaks A1, A2, A8. A
60 px block with two prongs between the pines reads as a castle tower, in a 1.2 s shot with no line. Use the lane-walk
front silhouette filled `#0e0a24`, 440 px tall or more, in a 220 px gap between two trunks, the horns against the
sky's `#9a2f72` band; eye dots as item 4, in the creature's `#ffd83a` (SETS has `#ffd0a0`).

**25. Set 4, the hall (20-31).** Owner SETS. Breaks A1, A3, A10.
- Beam: SETS 225, PEOPLE 210, horn tops 212; in creature-phone cell 3 the horns miss the beam. One number: beam
  underside 210, lintels 195.
- The runner (`#2a4ad0`, `#e03a4a`) is the most saturated thing in every hall frame: night values `#2e3a7a` and
  `#8a3550`, pale lines `#9a86d0`.
- The two pale walls are about 35 % flat area: posts every 1.2 m, a wainscot line at 0.9 m, 3 coat pegs with one small
  coat on the left wall, the font at 1.3 m. Hall 1.3 m wide, camera 12 cm off centre toward Resi's door.

**26. Set 2 `gap` (shots 4-5): the first body part in the hook.** Owner SETS + CREATURE. Breaks A1, A8 (a shadow has
its owner's outline), A9.
- v1: light strip about 40 px tall; two shadows as wide as trouser legs (a man at the door); frost as 2 px twig lines
  (cracks); a dark block in the middle of the strip with no name.
- Fix: gap 5 cm = a 90 px strip `#ffcf80`; the hoof 216 px wide in it, two toes, cleft 22 px, cuff blades hanging
  into the light; each shadow 10-12 cm wide, a narrow tapering stripe; frost = a white haze at 25 % plus fern crystals
  in 6-9 px strokes, spreading 300 px toward camera; name the block or remove it.

**27. Set 9 (35).** Owner SETS (Mama: item 12). Breaks A1, A5.10. SETS has Mama facing the wall, PEOPLE has her face
to camera with the mouth shut: PEOPLE wins, the shot is the proof. Camera at pillow height, 3/4, head 330 px wide,
eyes at y 780 or lower, the closed mouth line 45 px, Papa's mound behind, the dark window upper right, a moon stripe
`#b9cdf0` across the duvet. v1's wide is 45 % dark floor and beams.

**28. Set 5 (24).** Owner SETS. Breaks A8, A5.5. The shadow on Fini's bed is a two-prong bat shape: use the creature's
hall-stoop outline (arched horns, basket hump). The quilt stripes bend 15-40 px over his mound.

**29. Set 10 (40-42).** Owner SETS. Breaks the brief (no muddy greys), A8 (night is a hue). A grey door on a grey
wall: door `#5c5a9a`, wall `#3d426e`, floor `#34305a`, the switch glow `#a0c8ff` as a rim on the door edge, the strip
under the door `#cfe6ff`. Shot 42 keeps shot 4's framing (door bottom at Y 46 %) so the two rhyme.

## The director's 9 notes

| Note | Verdict | In item |
|---|---|---|
| 1 lamp pools as blobs | confirmed, with numbers; one pool per source | 16 |
| 2 cut the stube open | changed: keep Sol B's wall, remove the stove box, detail the wall and window | 16 |
| 3 set 7 `down` unreadable | confirmed | 18 |
| 4 Mama placeholder | confirmed | 12, 27 |
| 5 chains as stacked rings | confirmed, merged into the prop table | 10 |
| 6 plank limbs | confirmed | 11 |
| 7 costume robots | confirmed | 15 |
| 8 glasses | confirmed | 22 |
| 9 one source for props | confirmed; the rule is "who owns it", not "held or lying" | 10 |

## Count (for the scoreboard)

29 items: creature 10 (1-9, 20), people 8 (11-15, 21-23), sets, props and light 10 (10, 16-18, 24-29), missing
sheets 1 (19). Blocking 19. NEW kinds: the closed rim line that draws a box (2, 23), eye-dot spacing at distance (4),
a basket standing on the shoulders (6), prop ownership (10), night skin in the monster's hue (23).

Brief, one line: the creature in frame 0 is about 1.9x the room's scale, as on Sol B; I take that as the opening's
accepted cheat, and true scale holds from shot 20 (horns on the 210 beam).

DESIGN: FIX 29
