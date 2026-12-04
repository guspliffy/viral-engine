# FABLE-CHECK-1: the Adze design sheets (creative director, Fable 5.2, 4 Dec 2026)

The one design check. Judged against Sol's 5 refs (`ref/adze-look-1-creature.jpg`, `-2-frame0`, `-3-true-shape`,
`-4-sparks`, `-5-yard`), STORY.md v3 shots 1-34, `docs/rules/story.md`. Sheets looked at (in
`/mnt/project-files/videos/folklore-legend/adze/design/sheets/`): combined-sheet, combined-phone, frame0-strip,
people-poses, people-turn, people-phone, creature-model, creature-poses, creature-unfold, creature-phone, sets-room,
sets-out, look-swatches. Staging in the combined sheet was NOT judged (placeholder).

Conventions: px at 1080x1920 unless "Sol px" (Sol's 941x1672 sheet, x1.1477). u = 1 cm. Hex = Sol's only
(SOL-BUILD-PROMPTS.md "§n", DESIGN-SETS.md section 0). Cells: combined 1-8 (row by row); people-poses 1-20 (5 per row);
sets-room = view row (wide / net / floor / corner) x state column; creature-poses by pose name.
Positions in pose items are SCREEN coordinates (x = to screen-right of the named origin, h = above the floor), not
arm `o` points.

## Verdicts
- **Creature: FIX.** The small firefly is right (do not touch `fly()`). The true shape has danger in the head, teeth
  and lantern, but still reads "armoured beetle on stilts": smooth dome cases, stalk arms 1/3 of Sol's thickness,
  squid-bulb hands, tails that read as legs. The unfold is a scale-up; the burn is a fade, not a burst.
- **Boy: GOOD design** (turn sheet, face, shirt: keep). Fix only the lap pose and how light sits on him.
- **Sister: GOOD design.** Fix the red hair ties (they read as two glowing red eyes) and the lap / hand-on-cheek pose.
- **Mother: GOOD design** (wrapper print is the best thing on the sheets). Fix the door / freeze arm (she waves), the
  hidden basket, the wrap.
- **Room: FIX.** The net is a glass tank. The wide view is a different, milky room from the net view. No lit wall
  behind the Adze.
- **Yard: FIX.** Set is close to Sol; the swarm is not "hundreds" yet.
- **Light / grade: FIX, the biggest problem.** Light discs are painted ON TOP of people, jar and creature, so the
  subject of every key image (I1, I3, I4, I5, I8) is the least readable thing in it.

## Fix list (most important first)

**1. BLOCKING. Light, all combined cells (1-7), sets light states.**
WRONG: every glow / feed / torch disc lies over the figures at alpha ~.5-.6. Cell 3: the sister, her neck and the mark
are gone under a red disc. Cells 2 and 4: sister and jar gone under olive. Cell 7: three faces under an orange disc.
The outer rings turn grey-olive on the violet wall and pools are ~600 px wide at W (spec: 94 px radius).
DO: Sol's layer order: `lightPool` sits directly above `room`, BELOW props, people, creature and net. Pools: at most
3 flat nested ellipses, screen blend, alpha .43 / .33 / .20 from the centre out, blur <= 2 px on the inner two.
Sizes: GLOW #A8C748 radius = 2 x halo (W 94, M 180, C 440 px); FEED #F04E40 radius 160 px at C; TRUE #A8C748
290x105 px on the floor under the chest; TORCH #FF9827 radius 300 px at M. Above people / creature / jar: at most ONE
screen disc at alpha <= .12. Figures take their light as flat patches instead: GLOW and TRUE = a strip #AEB54B,
0.9-1.9 u wide, on the light-facing edge of face, arm, leg (cloth: same strip at alpha .6); FEED = #F04E40 at alpha
.5 on her neck, jaw and near shoulder only, the boy gets a 1 u #F04E40 rim; FIRE and TORCH = skin #AA5936 / #57374E,
0.45 u rim #E6943A on light-facing contours, #3E3A70 on back edges.
DONE WHEN: in every combined cell the boy's shirt base samples within +-20 per channel of the look module's shirt
row for that mood; in cell 3 her face, neck and the mark are visible at 360x640; no ring is greyer than the wall
under it.

**2. BLOCKING. Frame 0, frame0-strip (all 4) + combined 1.**
WRONG: two green hazes ~800-1000 px wide cover jar, lid, pot and wall (L 47 %). The lid is lime, the glass is
invisible, the fly's wings are washed out and the face mask is an olive smudge ~150 px wide with 3 px teeth. On a
phone it is a green blob, not a face in a jar.
DO: Sol §2 exactly. Glow = ONE flat disc #A3BD45 alpha .33, radius 210 px, clipped to the glass, drawn BEHIND the
fly; ONE floor pool #C6D744, radii 493x126, blur 9, screen .43, behind the jar. Delete every other green shape.
Glass back #263552 / #374357 / #181731 4 px with the two steel-blue side ribbons and the two shoulder chips #9BA58D
.35. Lid stays ochre #BF8740 / #795038 / #281B35. Fly = `fly()` untouched, nothing drawn over it. Mask #23213B /
#17162E, opaque: 170 px wide at 0.0 s, 215 px wide from 0.5 to 0.85 s (the press on the glass), tail scaled with it.
Eyes two 9 px discs #FFF0A6 at +-0.26 mask width. Nine triangle teeth 12-18 px tall, #FFF0A6.
DONE WHEN: at 360x640 the mask is >= 60 px wide with two eye dots and a tooth row you can count; mask samples
#23213B +-10, lid #BF8740 +-25; mean L 28-38 %; the jar's tail is the brightest area.

**3. BLOCKING. Unfold, creature-unfold (t 0.92-2.33).**
WRONG: from 0.92 s a complete miniature creature (arms already on the floor) scales up to full size by 2.3 s, then
1.7 s of almost nothing. It reads as a zoom, not an unfolding. Halo rings are grey.
DO: Sol §1 keys, parts grow along their own length, never a uniform scale. 0-0.65 s: 12 px spark to a 70 px fly
with one 90 px smoke curl (as now). 0.65-1.5 s: a smoke COLUMN rises to 340 px tall x 110 px wide; chest light inside
it at 40 % size, ribs a closed slit (width .1); arms folded on the column, hands at chest height; the shield head
appears at the top from 1.3 s at 50 % size. 1.5-2.2 s: the column grows until its top touches the beam at 2.2 s.
2.2-2.9 s: the spine BENDS under the beam: hump forms, neck swings down 0 to 75 deg; wing cases split 0 to 22 deg
apart from 2.0 to 2.65 s; ribs open .1 to 1 between 1.5 and 3.6 s. 2.65-3.8 s: arms come down last: near hand
touches the floor at 3.6 s, far hand at 3.8 s, root tips trail .16 s. Eyes ramp .25 to 1 from 1.65 to 2.4 s. Glow 1.0
at 3.7 s, .88 at 4.0 s. Halo = #A8C748 screen, 2 rings, alpha .20 / .10.
DONE WHEN: on the strip, t 1.50 is a column with no hand on the floor; the hump touches the beam before any hand
comes down; hands reach the floor only after 3.5 s; width:height goes from 1:3 (1.5 s) to about 1:1.1 (4.0 s).

**4. BLOCKING. Burst and sparks (I7), creature-poses burn 0 / .5 / .8 / 1.**
WRONG: about 60 small sparks in a 150 px cloud at the chest, none reach the thatch; burn 1 is the whole body at
alpha ~.15 (an opacity fade); the burn cells are darker than the loom cells.
DO: Sol §4. No global opacity on the body. Body leaves in pieces: 18 flat crescents #342357 / #211839 / #1D1433
2 px, 20-105 px wide, torn off the wing and back contour, moving 45-180 px up and screen-right; 7-10 curled holes cut
into the outer wing edge; head + at least 3 rib bars stay as silhouettes through burn .8. Chest core #FF9B1C /
#D74323 with #FFFF64 centre, scale .65 to 1.2 then down to .12. Spiral: 1,000 tapered ellipses on Sol §4's "Spiral"
path (first point 40 px above the chest centre, last point in the thatch), 2/3 at 2-5 px, 1/3 at 6-13 px, twelve at
18 px, colours #FFDA3D #E94B34 #E7EE5B #FFF27E, cross-track spread 24 px at the chest to 105 px at the top, `hash(i)`
only. Fire pool #FF9827 screen, radii 475x235, blur 16, behind the creature. Burn 1: zero body outline, 6-10
crescents still falling, >= 300 sparks still alive, the oil pool #F89917 / #DA5D22 on the floor.
DONE WHEN: burn .8 shows a spark band from chest to thatch that reads at 360x640; burn .5-.8 cells have mean L
28-38 %; burn 1 has no ghost of the pose.

**5. BLOCKING. Room grade, sets-room wide row + combined 5-7.**
WRONG: the wide view is milky lilac (L 41-47 %) with tall pale haze columns and a pastel door; the net view of the
same room and state is deep indigo (L 34-38 %). The wall colour will jump at every cut. In TRUE (combined 5) the Adze
(#211A49) stands on unlit #382C77 and its back and tails sink into the wall.
DO: one wall row per state in every view: unlit clay #382C77 / #2D2562 / #231B48; lit clay #6E467E / #3D2F72 /
#211845 only inside the key light's pool. Delete the haze columns in the wide view. Door #23858E / #1D5A69 / #211A3E
in every view. TRUE: one flat lit-clay patch #6E467E behind the Adze, an ellipse centred on the chest, radii = 1.15 x
the creature's half-width and half-height, plus a second ring 12 % larger at alpha .5; over thatch use #2F2A6E.
DONE WHEN: wide and net cells of one state differ by <= 4 points mean L; every night cell is L 26-38 %; >= 80 % of
the Adze's contour sits on a ground >= 12 L points lighter than its body.

**6. BLOCKING. Mosquito net, sets-room net row + combined 2-5.**
WRONG: a rigid cuboid with ruler-straight white edges and a flat lid: it reads as a glass tank, and its edges cut
across the Adze in cell 5. The story needs "a hole in the net" to read.
DO: DESIGN-SETS 1a: a cord from the middle beam to a 60 u ring at h 205; no flat top. Four ridge seams run from the
ring to the mat corners, each sagging 12 u at mid-length; between them the veil falls in 6-8 seeded soft folds;
every edge is a curve (no straight run over 60 u), side walls bow inward 10-14 u at mid-height, the hem lies 4-6 u
onto the mat in 5-7 small waves. Veil #BDB2DF alpha .26, tone #8A7CB4 alpha .18, seams #CFC5E8 2 px alpha .34
(no white, no alpha above .34). The hole: 9 u, ragged, at x122 y150 h35, plus the old darned ochre patch one
hand-span (18 u) from it.
DONE WHEN: no straight net edge in any net cell; the sleepers' faces read through it at 360x640; a stranger says
"mosquito net".

**7. BLOCKING. Boy + sister, people-poses 12-13 (sit_hold, I8).**
WRONG: she lies flat on the floor in front of him; in 13 the hand on his face is drawn as his own arm (he seems to
cover his mouth). The touching image is missing.
DO (origin = floor under the boy's pelvis): boy sits on his heels, body turned 35 deg toward screen-right, pelvis
h 18, shoulders h 62, head centre x +6 h 78, head tipped 15 deg down toward her. Sister on her back, diagonal
across his thighs: head x +28 h 50 (in the crook of his far arm, face turned 3/4 to camera), hips x +5 h 30, knees
bent over his near thigh x -18 h 26, feet hanging x -30 h 8. His far hand cups her far shoulder at x +34 h 48; his
near hand lies on her knees at x -16 h 30. Cell 13: her camera-side arm goes from her shoulder (x +22 h 46) up to his
camera-side cheek (x +10 h 74): whole hand flat below his eye, thumb at his jaw, covering <= 25 % of his face; her
eyes half open. Draw order back to front: his far arm, boy, sister, his near arm, her reaching arm, her hand.
DONE WHEN: >= 6 u between the two head outlines; both faces and his near eye visible; the arm on his cheek joins HER
shoulder; armcheck CROSS 0 on both cells.

**8. BLOCKING. Mother wrap, people-poses 15 + combined 7.**
WRONG: three heads stacked in one column, the boy's face under her chin, the sister a blue bar; nobody can say who
holds whom.
DO: keep item 7's pair unchanged. Mother kneels behind and screen-left of the boy: pelvis x -22, torso leaning 20 deg
toward screen-right, head centre x -14 h 100, her forehead on the back of his crown, her face 3/4 and offset >= 0.6
head-width from his so both show. Her near arm: shoulder x -10 h 96, elbow x +2 h 62, hand flat on the sister's waist
x +14 h 40. Her far arm goes behind the boy; only its hand shows on his far shoulder. The three heads form one rising
line: sister h 50, boy h 78, mother h 100.
DONE WHEN: three faces separate at 360x640; each arm joins its own shoulder; armcheck CROSS 0.

**9. BLOCKING. Mother door + freeze, people-poses 18-19 + combined 8 (I9).**
WRONG: her raised hand is in mid-air like a wave (there is no door under it) and the ash basket, which carries the
green spark, is a 30 px sliver hidden on her far hip.
DO, Sol §5 "Mother" / "Wrapper and hands" / "Ash basket": back 3/4, her right side toward camera. Basket on the
RIGHT hip in both cells: rim ellipse 30 u wide, centre 13 u to screen-right of her spine at h 103; right elbow 28 u
right of the spine at h 90, right hand on the basket's lower front at 22 u right, h 84; ash mound #95869C / #6D6286
with 12 flecks showing above the rim. Cell 18 (shot 32): LEFT hand grips a door edge (draw a 4 u wide stand-in bar
30 u to screen-left of her spine): hand at h 130, elbow below it at h 110, thumb on her side, lobes hidden behind
the bar. Cell 19 (shot 33): the left arm has let go and hangs straight, hand at h 61, 19 u to screen-left of the
spine, lobes spread 15 deg; shoulders up 2 u, head back 3 deg, weight on both feet, basket tipped 5 deg.
No hand above waist height in cell 19.
DONE WHEN: the basket with ash is fully visible in both cells (>= 220 px wide at the yard framing); nothing reads as
a wave; the cell 18 hand is within 2 u of the bar.

**10. BLOCKING. Yard swarm, combined 8.**
WRONG: about 60 dim 2-3 px dots, almost no middle tier, and the 7 near flies stacked in one column at lower right.
It is "some fireflies", not "hundreds, all facing the door".
DO: Sol §5 counts with DESIGN-SETS 1d sizes: 190 far dots 4-8 px, 56 middle flies 18-44 px with a dark face notch,
8 near flies (body 60-80 px, halo 90-120 px). Half above the mud wall (sky and palms), a quarter in the mango, a
quarter over the yard. Near flies: >= 140 px apart, at least 2 above the wall top, at most 2 in any 300x300 px box,
none within 20 px of the mother's outline. Every fly = two flat discs #CFE74B and #98AC40 .26, no blur; faces
straight at the door.
DONE WHEN: at 360x640 you can count >= 40 separate lights and the sky band between canopy and wall holds >= 60 of
the 254.

**11. BLOCKING. Adze arms and hands, creature-model (main + two hand studies), all poses.**
WRONG: arms are stalks ~6 u thick (Sol: about 18 u); with the long thin tails the creature reads as a crane fly. Each
hand is a pointed bulb with a pinched waist before the roots: a squid.
DO: arm width, Sol px: near arm 62 at the shoulder, 48 at the elbow, 36 at the wrist; far arm 52 / 40 / 30; smooth
taper, fills #292150 / #1C173C / #130F2C 3 px, the 2 px #B7CB4B seams stay. Palm = a flat wedge, 36 wide at the wrist
widening to 70 at the lobe line, 83 long, no bulb and no narrowing. Three blunt lobes 22 wide x 30 long plus one
thumb lobe 18 x 26 at 40 deg from the palm side. Each lobe runs straight on into its root: root base = lobe width,
tapering to 2 px over 75-130 px, one S-bend, at most one fork; no width step over 2 px where lobe meets root. Outer
edge of each hand: broken rim #6A55A3, 2-3 px.
DONE WHEN: overlay on ref 1: arm widths within 6 Sol px at shoulder, elbow, wrist; in the hand studies the widest
point of the hand is the lobe line, not mid-palm.

**12. BLOCKING. Wing cases, creature-model + all poses.**
WRONG: two to three concentric smooth domes with a continuous thick ochre rim: a beetle shell.
DO: exactly two cases (delete the third arc). Each a long leaf, length:width about 3:1, on Sol's arcs
(312,194)-(446,91)-(595,111)-(736,321) and (360,184)-(605,441) Sol px. Opaque fill #464076, tone #302654 on the lower
40 %, outline #1A1534 3 px. Trailing edge from (736,321) to (638,480): 7 wedge notches 25-60 px deep and 18-40 px
wide by `hash(i)`, 4 holes 14-30 px in the last 120 px showing the wall, 5 smoke curls 30-50 px off the wedge tips in
#211A49. Pattern in ochre #BE8A40, following the arc at 22 / 48 / 74 % of the case width: a row of 18 dots 4-9 px; a
row of 12 scallops 12-20 px, 3 px stroke; a 2 px zigzag of 14 teeth. Rim band: 8 px, broken into 9-11 dashes of
30-70 px with 8-20 px gaps, fading to nothing over the last 30 % toward the torn end.
DONE WHEN: silhouette test (creature filled flat black): the back edge shows >= 7 notches and no arc is a clean
semicircle.

**13. BLOCKING. Smoke tails, creature-model + all poses.**
WRONG: three to six outlined tubes ending in points on the floor: legs. The Adze drifts without steps, so planted
"feet" will slide across the floor in every move.
DO: below the kink (707,523) Sol px, no 3 px outline. One smoke skirt: from the waist it widens to x350-690 at the
floor; edge = 9-12 scallop curls of radius 18-45 px; three flat tones #2B224D (rim layer), #211A49, #161330; the
three tails stay as darker S-sweeps INSIDE the skirt, with no wall visible between them over the top 60 % of their
length. The lowest edge stops 10-30 px above the floor line; under it a flat shadow #120E29 alpha .35. Add 5 wisps
3-6 px wide. Delete every detached "C" curl (each curl touches the body). Drift: skirt curls offset by `hash(i)`
phase, 6 px over 2.4 s.
DONE WHEN: flat-black silhouette shows no separate leg and no point touching the floor; a stranger says "smoke".

**14. BLOCKING. Head and chest in the poses, creature-poses (all 10) vs creature-model.**
WRONG: the poses do not use the model sheet's parts. Open mouth = a solid dark-red triangle (a beak), loudest in
"turn" (shot 19, "mouth splitting far too wide"). Chest = a scalloped striped grub with bars bulging past the
opening and grey halo rings. Eyes vanish at phone size.
DO: poses call the same head and chest as the model sheet. Open mouth = face study 3: a long narrow split from the
mask tip toward the chest, interior #100D25, 16 paired needle teeth 4-10 px on BOTH edges, teeth #FFF0A6 at alpha
.85 and NOT darkened by mood. Chest = the smooth hollow opening with seven bars clipped to it, each bar bowed 16 %
of the opening width; core #93AF37, #DCE94B (70 %), flame tongue #F8E77A (30 %); feeding #F04E40 / #96344A /
#FFD17A. Halo #A8C748 screen, 2 rings .20 / .10, no grey. Eyes: core = 0.045 x head width (min 7 px) #FFF0A6 plus
one flat disc of twice that at alpha .25; never brighter than the chest.
DONE WHEN: "turn" shows teeth on both edges at 360x640; chest core samples #DCE94B +-8; no red or brown in the mouth.

**15. BLOCKING. Sister's hair ties, people-turn row 2 + people-poses 3, 4, 7-9, 12-13, 15, 20 + combined 5.**
WRONG: two thick bright red bars side by side on a dark mass read as glowing red eyes, in a film where red means the
Adze is feeding.
DO: each tie = one band #D84446, 0.033 head-height thick, wrapped round the BASE of its puff where it meets the
skull, following that curve (so the two ties tilt +35 and -35 deg, never parallel), length = the puff's base width.
No glow, no highlight; it darkens with mood like cloth.
DONE WHEN: red tie area <= 1.5 % of the head's area; at a 64 px wide thumbnail of cell 4 nothing reads as eyes.

**16. POLISH. Ceiling bend, creature `ceilingY` + combined 5.**
WRONG: the bend stops at 30 deg, so the head rides at hump height.
DO: body scale stays 1. At ceilingY 215 u the hump top sits in the thatch at 228-230 u; the neck may bend to 75 deg
(upper spine 30 + neck 45) so the shield centre hangs at h 150-175 u, 45-50 u in front of the chest centre; antennae
lie back within 10 u of the beam underside.
DONE WHEN: hump touches the beam (within 3 u), nothing above 230 u, head centre between h 150 and 175.

**17. POLISH. People line weight, all people sheets + combined 8.**
WRONG: people carry a wobbly ~8 px outline (1.0 u) next to sets and creature at 2-3 px: stickers on a painting.
DO: body outline = 0.4 u x the shot's px/u, clamped 2.5-4.5 px; face lines 60 % of that; creature 3 px.
DONE WHEN: the mother's outline in combined 8 measures 3.5-4.5 px.

**18. POLISH. Open hands, people-poses 10, 18, 19.**
WRONG: a raised open hand is a paddle ~0.85 head-height long with no fingers: an oven glove.
DO: open hand length 0.62 head-height, width 0.55 of its length; far edge cut into 3 round lobes by 2 notches 0.25
hand-length deep; thumb lobe at 45 deg.
DONE WHEN: handcheck HAND_SIZE 0; three lobes countable on cell 10 at full size.

**19. POLISH. Small pose fixes, people-poses 1-2, 5, 16-17.**
WRONG: the sleeping boy is a straight plank; in kneel_slam he looks away from the jar; the sweep basket hangs 8 u in
the air and she looks at camera.
DO: cells 1-2: hips bent 25 deg, knees 50 deg, upper back curved 10 deg. Cell 5: head pitched 25 deg down, eyes on
the jar. Cells 16-17: basket base on the floor line (within 2 px), head pitched 30 deg down, eyes on the broom tip.
DONE WHEN: each reads at a glance; lowest body or prop point within 2 px of the floor line.

**20. POLISH. Dressing, sets-out yard cells + sets-room net / corner rows + frame 0 wall.**
WRONG: the three mangoes are bright angular gold lumps (they read as lanterns or big fireflies); the walls and the
upper half of frame 0 are bare next to Sol.
DO: mango = a rounded kidney oval 33x59 px, #7E6642, shade = leaf shade #173B57 at alpha .4 on the lower third,
outline #1A2041 2 px, on a 2 px stem; 4 of them. Walls: 20-30 of Sol's three-arc clay marks per visible wall, strokes
5 x 28-75 px in the wall's tone colour, none within 40 px of a face. Frame 0: 14 arc triples 20-80 px and three
hairline cracks from the bottom corners on the floor (Sol §2 "Floor").
DONE WHEN: no mango is brighter than a middle-tier firefly; no wall area over 300x300 px is flat.

## For the shot spec (not builder items)
- Frame 0: jar centre at 35-55 % from the top (placeholder has it at ~64 %), and Sol §2's sleeping corner in frame:
  the child's hand (82x48 px) and the net edge at the left, so the danger is next to a person from 0.0 s.
- Shot 18: the Adze at 60 % of frame height (1152 px, Sol §3); the net never between camera and creature; head on lit
  clay, never on thatch.
- Glow shots 3-13 at C or closer: at W the fly is a 47 px dot and the children are too small for I3 and I4.

One line on the brief: item 9 puts the basket on her RIGHT hip and the LEFT hand on the door, following Sol's approved
ref 5; this replaces my DESIGN-PEOPLE line 110 and FIX-PEOPLE-1 items 10-11.
