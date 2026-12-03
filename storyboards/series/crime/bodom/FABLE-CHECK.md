# Lake Bodom: the ONE design check (Fable 5.2, 3 Dec 2026)

Checked once: people-sheet, faces-sheet, killer-sheet, frame0, frame0-strip, motion-sheet, sets-sheet-p1/p2, props-sheet,
phone-sheet (`out/bodom/design/`), against D1-D5 (NOTES.md), design-guide Part A/B, and the Banco Rio bar
(`crime-heist-2/design/frame0-composite-v2.png`: one figure 70 % of frame height, real set behind, sheen on leather,
two-colour rim light). Specs are cited by line range only: PEOPLE = `DESIGN-PEOPLE.md`, SETS = `DESIGN-SETS.md`.

**Verdict in one line:** the specs are fine, the two libs did not build them. People are standing dolls that can only
rotate as planks; sets are flat colour fields with boxes for props. Every D5 hero shot fails on its own still today.

**Rank (what hurts the video most, D5 hero shots first):**
F1, F2, F3 (frame 0) > P1 (bodies cannot bend: 3, 11, 21, 32) > S1 (the shoes: 11, 19, 25, 29) > S2 (flat tent: 3, 21)
> P2 (killer pieces: 2, 24, 33) > S3 (tent is a white box: 2, 18, 33) > S4 (water wides: 8, 12, 28) > P3 (faces: 11,
16, 24, 30) > S5 (forest floor: 25) > S6 (bike insert: 5) > S7 (rooms: 6, 30) > P4 (costumes) > P5 (turnaround, poses).

Count: FRAME 0 composite 3, PEOPLE 5, SETS 7. Numbers are starting points, the read is the goal (guide A13): where a
number does not read on the phone sheet, make it read and log the number that worked.

All px are in the 1080x1920 frame. Screen positions in F1-F3 come from projecting the SETS plan (lines 94-122) through
the camera in F1; tolerance +-40 px. "Must read" sizes win over the camera numbers.

---

## FRAME 0 COMPOSITE (shot 1, 0-2.6 s; needs both libs in one scene)

Replaces the sizes in PEOPLE lines 174-185 and 282 (written for the back gable) and the camera in SETS lines 216-229.
D1 stands: order from the lake wall Maila, Nils, Seppo, Anja; the killer at the lake-side wall; blade above Maila.

### F1. SETS: the tent interior, camera and light  [A3, A5.10, A8, A9 name every shape, A10, A11]
**WRONG** (frame0.png; sets-p2 shot 1): y 0-1050 is one flat pale wall (`#e3eaf7`, one seam at y 520), y 1050-1920 one
flat navy field. No ridge, no gable corner, no converging seams, no ground sheet, no pillow, none of the props of SETS
lines 102-106. Mean 46 % (measures.json 1@0.2) = a snow wall by day; DAWN target is 28-40 %. Sets-only still has a
navy wedge upper left nobody can name.
**DO**
- Camera (3/4 from the foot end, forest side; the forest slope and door gable are cut away, NOT drawn as a dark
  wedge): C (0.75, 0.85, -0.70) -> T (-0.70, 0.50, 0.70), f3 1500 (h 0.85 / d 2.05 / pitch -10, 44 deg round from the
  ridge axis toward the lake wall). Push 0.12 m along the view axis over 2.6 s (+5 %), eased, never back.
- Where the tent lands at t 0: the lake-side eave + sod line runs from (567, 985) to (1080, 1085); the corner seam
  between back gable and lake slope runs from (567, 985) up-left to (0, 220). Left of it = back gable, right of it =
  the lake slope, filling the frame to the top. The low lake wall (0.35 m) is 190 px tall behind Maila's head.
- Canvas: lake slope base `#a9c0e6` (not `#dfe8f6`), hot spot `#eef2e6`, radial r 330 px, 5 stops, centre (560, 640);
  back gable `#6f8cc4`; 4 seams on the slope, 3 px `#8fa6cf`, converging to the upper left, each sagging 6-10 px;
  eave scalloped 3 cm between guy points; sod band 60 px `#5a3a4a` along the eave line.
- Floor: ground sheet `#34443a` visible as 2 strips or more between the bags; pillows = rolled clothes, dented (Nils's
  is his rolled leather jacket `#3b2a22`); Seppo's tweed cap and ONE enamel mug (70 px or more) at the gable foot.
- Light: frame mean 30-38 %, pixels under 16 % at 10 % or less; the hot spot is the brightest area; bags and floor
  18-28 % value; a 3 px rim `#c4d3e0` on the canvas side of every mound and head.
**DONE WHEN** with the people layer off, a stranger at 360x640 says "inside a tent"; corner seam + 3 converging seams
visible; mean measured 30-38; every shape has a name.

### F2. PEOPLE: sleepers that lie down  [A5.1-A5.6, A7 row 1, A14 "tied-up victims"]
**WRONG** (frame0.png): Maila and Nils stand upright in sacks: heads vertical, Maila's bag a vertical red column
250x620 px from y 1300 to the frame bottom, straight hems under round heads, the lining band a white pointed wedge
300 px long (paper plane), Nils's forearm two stacked pale-blue rectangles, Seppo a cap with no face at the left edge.
No pillow, neck, collar or touch. Reads as people standing in coffins.
**DO** a `lyingInBag()` pose drawn along a body axis (never `fig()` upright):
- Axes: Nils from head centre (224, 1215) to hip (750, 1475) = 26 deg below horizontal to the right; Maila (moved
  0.14 m toward Nils) from head centre (600, 1160) to hip beyond the right edge near (1080, 1300) = 18 deg. Feet are
  off-frame right. Bags widen toward the camera: Nils 250 px across the shoulders, 330 at the hip; Maila 200 -> 250.
- Heads, chin to crown: Nils 190-205 px, Maila 150-160 px; rolled 45-55 deg from upright, crown to the upper left
  (never under 35 = standing); sunk 30 % into the pillow. Nils on his back, a true 3/4 head turned 20 deg to Maila,
  lid arcs, soft mouth line. Maila on her side FACING Nils and the camera, forehead within 40 px of his near
  shoulder (about (460, 1200)), hair fallen across the cheek, red clip 12 px or more.
- Neck and day-clothes collar visible on both; the turned-back band 45 px wide in a soft U under each chin (0.55 head
  wide, 0.07 head deep), plain flannel `#d9cdb4` (no check pattern next to faces).
- Mounds: shoulder lift, hip rise, lit side toward the canvas, shade 25 % darker at most; 5-6 quilt lines across each
  bag bowed 15-40 px; a dark valley 20-30 px between Maila's and Nils's bags.
- The touching part: Nils's left forearm on top of his bag (`attachedArm`, creased sleeve); Maila's open hand, 70 px
  or more, on his upper arm near (500, 1250).
- Seppo = a navy mound across the lower-left corner, one knee up, below y 1690; his head only if Maila stays 150 px.
  Anja out of frame (D1).
- One object, one colour: bag fills = SETS line 30 (`#c4562a`, `#4e7a3a`, `#2e4e8e`, `#d0a032`), under DAWN tint.
- Life: bag tops 5 px, period 4.2 s, offset 0.9 s; Maila's hair lifts 4 px at 0.6 s; Nils's brow at 2.0 s.
**DONE WHEN** black-fill at 360x640 = two people lying + a third body, no vertical column; head roll measured 45-55;
headcheck passes; a stranger says "asleep", not "standing".

### F3. BOTH: the shadow, the blade, the motion keys  [A1 row 1, A2 threatening person, A8 owner's outline, A11]
**WRONG** (frame0.png, killer-sheet K1, frame0-strip): the shadow is a 420x560 rectangle with a ball on top, jammed
at the right edge (x 580-1040), crown at y 495 inside the caption band, flat `#3f4a6e`, hard edge, no arm, no collar,
no gap = a fridge / gravestone. The blade is a 30 px white triangle at (600, 910) = a mouse cursor (A1: a 310 px blade
already failed). K1 "arm up" is a triangle flag. In the strip nothing travels: 0.42-2.50 s are the same frame.
**DO**
- Outline: PEOPLE supplies the true outline of the pose, SETS projects it with `shadowOnCanvas` (no hand-drawn box).
  The killer KNEELS on one knee outside the lake wall at x -0.75, bent 25 deg over it, 0.25 m off the canvas, crown at
  1.0 m (a standing man's head is above the 1.45 m ridge and would never land on the canvas).
- On screen the shadow leans with the slope, 35-40 deg to the upper left: hip at the eave line near (675, 1005),
  shoulder line centred (457, 736), crown (330, 580): below y 520, clear of the captions. Hip to crown 520 px or more,
  shoulders 300 px or more, head oval 130 px wide sunk between the shoulders (no neck gap), two collar wedges breaking
  the shoulder line, shoulders sloping 15 deg, torso tapering 12 %.
- The knife arm on the door side (screen right): shoulder end (600, 760) -> elbow out at (800, 690) -> fist (735,
  810); arm 95 px thick; a LIGHT GAP 40 px or wider between forearm and torso (that gap says "arm").
- Colour: core `#353b76`, edge 3 px at fist and forearm (touching), 14 px at head and far shoulder, bent 3 px at each
  seam. It sits on the hot spot (F1): darkest shape on the brightest canvas.
- Blade (SETS): single-edged, steel `#e4ecf6`, spine `#5a6478` 6 px, ink 4 px, bevel 8 px, 32 px wide at the canvas.
  Entry (725, 820), pointing down-left to a tip end at (690, 985). Its first 60 px lie over the fist's dark shadow
  (light on dark). Raise the visible cap from 0.18 m to 0.22 m. Tip never closer than 90 px to Maila's hair; no blood.
- Keys: **0.00** shadow whole, fist at the canvas, the blade's own outside shadow 90 px beyond the fist, everyone
  breathing. **0.30-0.40** lean in: shadow +6 %, core to `#2a2f66`, a dent cone 45 px across (4-stop radial), 3 seams
  pulled 6 px toward it. **0.40** tip through, 2 px dark slit each side. **0.40-0.80** blade 0 -> 80 px. **1.0** 110
  px. **1.8** 170 px, then hold with a 2 px tremble at 1.5 Hz. **0.9-1.1** one 30 px glint slides to the tip.
  **0.40-2.6** the elbow shadow travels 150 px down-forward. **0.6** Maila's hair. **2.0** Nils's brow. Frame-to-frame
  mean change 8 % or less.
- Size: shadow + arm + blade together 28 % of frame height and 45 % of frame width or more at 1.8 s.
**DONE WHEN** at 64 px wide the frame is "a man's shadow over sleepers"; K1 black-filled alone = "kneeling man, knife
arm"; the 12 fps strip shows the blade longer in every frame 0.42-1.83 s and no frozen stretch; blade measured
150 px or more at 1.8 s.

---

## PEOPLE (Opus senior builder)

### P1. The rig cannot bend: every lying, sitting and kneeling body is a plank  [A4.6, A4.7, B5, B7, A12]
**WRONG** (motion-sheet): M3, M6, M7, M8, M9 are the standing figure rotated in one piece (M8 "lie down" = a board
falling over; M7 and M8 end 20-40 px UNDER the floor line; M9 never bends a knee). M2 "ride" = a man standing on a
grey box, no seat, no pillion. M4 = a T-pose sliding down. M1 = legs never part. M10 = no visible change. M11 = a
lying plank with one arm straight up. No sheet shows the poses of hero shots 3 + 21 (Nils on the flat tent), 11, 6 +
30 + 31 (old Nils seated, cuffed, bowed), 32 + 34 (boys prone), 7 (riding).
**DO** a jointed pose set (hip, knee, ankle, shoulder, elbow, neck; bones constant +-3 %, PEOPLE line 80), one cell
each with the figure 60 % of the cell width, then the moves between them (PEOPLE lines 261-276):
- LIE-SIDE (3, 21): on his right side, half on his front; trunk 10-15 deg off horizontal on screen; thighs 25 deg
  forward, knees bent 40; right arm under the head, left arm forward with the open hand on the canvas; face into the
  arm (hair + one ear only); bare feet 0.152 H; canvas dents 12 px under hip and shoulder; body 640 px (3), 600 (21).
- SEATED (6, 31, judges) and ASTRIDE (7): thighs 0.38 of standing length, a visible lap, both feet planted with
  contact shadows; rider's hands on the bars, elbows 25 deg; pillion's hands at the rider's waist SIDES.
- KNEEL (M9, K6's rise, K1's pose in F3): one knee down, shin flat on the ground, trunk folded 30 deg.
- PRONE on elbows (32, 34): chest 0.12 H off the ground, forearms flat, boot soles toward the camera in 32.
- WALK: stride 0.38 H, contact / passing / contact, the planted foot fixed, hips and shoulders counter 3 deg.
- M8: from the left elbow, the elbow slides out, shoulder lowers, head lands at 0.9 s and sinks 6 px.
**DONE WHEN** no move on the sheet is a whole-body rotation (3 joint angles or more change in each); no foot or hip
crosses the floor line; LIE-SIDE, SEATED, KNEEL, PRONE are named right black-filled at 360 px.

### P2. The killer's pieces are three different things, and the blond man is not blond  [A2 threatening person, A14, D3]
**WRONG** (killer-sheet): K5 (shot 24) = a bell with a hexagon head, no arms, no legs = chess bishop / hooded ghost.
K4 (shot 2) = folded paper: a quad arm detached from a torso polygon, a pentagon head. K6 (shot 33) has DARK BROWN
hair (the last line of the film is "a blond man"), a glowing bare neck and tan gloves; the "same scale" cell draws
him 2.3x Nils (D3: 1.07). The eye sizes disagree: PEOPLE line 210 gives a 1.5 px core at 760 px (my error), SETS
line 266 a 110 px halo (cartoon).
**DO** ONE body drives K1-K6: the K6 back-view rig, rel 1.07, shoulders 0.30 H, jacket `#262c38` hip length, collar
wedges, rubber boots.
- K6: hair straw `#e0cf9a`, short, 2 strand lines, the lightest spot in the mask; gloves `#2e211c`; neck under the
  DAWN tint; 340 px; rim `#dfe8ee` 3 px on the lake side.
- K5 = that body's front silhouette, flat `#0c0d12`, no inner lines. At 760 px tall: shoulders 228 px; head 115 px
  tall x 84 wide, overlapping the shoulder line by 12 px, tilted 4 deg; arms hanging as their own shapes with a light
  gap 14-22 px from armpit to wrist; mitt hands at mid-thigh; legs apart, gap 20 px, lost in mist below the knee.
  Eyes: core 12 px across `#ff2a1c`, halo radius 20 px `#c81e14` at 35 %, 26 px apart, the left 3 px lower. The mist
  behind him is lighter than he is (`#d4e8f8` band).
- K4 = the back-3/4 of that body bent 25 deg at the hip, left forearm flat ON the canvas (one continuous sleeve), head
  below the shoulder line, flat `#1c2230` with 4 inner lines only (collar wedge, back seam, hem, boot tops), 660 px,
  feet wide with a contact shadow. Curves, no facets.
- K2: add the heel roll (heel down with toe up 20 deg; flat; back heel peeled 30 deg) and a rounded toe. K3: add the
  `pinch` cell at 330 px.
**DONE WHEN** K4, K5, K6 black-filled side by side are one man (height 2.6-2.8 x shoulder width); K5 at 273 px is
called "a man standing in the dark"; K6's hair is the lightest pixel group inside the mask.

### P3. Faces of the hero close-ups  [A6, A14 helmet/skullcap]
**WRONG** (faces-sheet): Nils at 62 = a bald egg with grey blocks on the ears (headphones), reads 80. Hospital Nils:
the bandage is a white board hanging over half the face, three triangle spikes on top = a crown; `speak` is a happy
grin with teeth (the line is a hoarse whisper through a broken jaw); `remember` = `rest`. Anja `shock` = eyes rolled
to the ceiling + a smile line = bored. Maila: eyes 0.62 hw with a heavy double ring = doll stare; her and Nils's
`laugh` are half-lidded smirks. All 25 heads are frontal; every hero close-up is a 3/4 or a lying head.
**DO** at head 450 px:
- Old Nils (PEOPLE lines 115-117): a real hair shape, side part, temples receded 0.18 hh, 4 strands `#b4b2ac` over a
  skin-coloured crown, hair running down behind the ears; 2 forehead lines, 1 lower-lid fold, 2 lines at each eye
  corner, 2 beside the mouth, a softer jaw.
- Bandage: a wrap that follows the head: one band 0.34 hw wide from under the chin up both cheeks in front of the
  ears and over the crown, one round the forehead; both eyes clear; 3 weave lines; hair = 3 soft locks 0.2 hw long.
- `speak`: lips part 20 px, no teeth, jaw fixed. `remember`: inner brow ends up 12 px, 6-8 px white above the iris.
- Anja `shock`: lids open only, irises up 25 % of the eye height, inner brows up 12 px, mouth a small open oval
  30x20 px, no smile line.
- Maila: eye 0.50 hw wide x 0.44 hw tall, one upper-lid line, iris 0.55 of the eye width with its top 15 % under the
  lid, 3 lash ticks. `laugh` (both): lids 0.35, brows UP, cheeks raised, mouth open 0.10 hh with the teeth band.
- New cells: Nils asleep 3/4 at head 560 rolled 35 deg (15); Anja 3/4 at 420 (16); Maila asleep on his shoulder at 200
  (11); old Nils 3/4 `cuffed` at 300 (30); the boys 3/4 at 300 (34).
**DONE WHEN** a stranger says "grey-haired man about sixty", "boy with a bandaged jaw", "scared girl"; six heads
differ at 360 px.

### P4. Costumes are not the spec's and not 1960  [A7 period, A9 name every shape; bar: Banco Rio]
**WRONG** (people-sheet): Nils's "leather jacket" = a tuxedo with shawl lapels. Maila's cardigan = a plain red jumper
with a pink collar. Anja's anorak = a green jumper; her braid is a stiff plank hung from the shoulder. Seppo's flat
cap = a baseball cap with a long peak (faces-sheet: peak 0.9 hw sideways). A pair of tick marks on every shoulder
has no name. No helmet with goggles on the sheet. Flat fills, no shade tone, no creases: far under the bar.
**DO** build PEOPLE lines 93-104 and 125-148; the three parts that name each:
- Nils: zip line `#b9b2a6`, flat collar points 0.06 H, rib waistband 0.035 H with 8 ticks; sheen `#6b5444` on the near
  shoulder and forearm; 3 elbow creases.
- Maila: 5 wooden buttons `#c9a67a` (top open), 9 pale diamonds `#e9dcc0` across the yoke, cuffs to the thumb base;
  round blouse collar `#f0eadc`.
- Anja: pouch pocket, hood flat on the back, white collar; the braid starts BEHIND the left ear, lies along the neck
  and over the shoulder to 0.62 H, tapering 0.05 H -> 0.03 H in an S-curve, 9 chevrons, bow.
- Seppo: crown 1.15 x the skull, peak sewn down under the crown front, tip 0.2 hw at most past the forehead.
- All: the ONE shade tone (mix 0.22) on the far arm and leg, under collars and hems; delete the shoulder ticks; add
  the helmet + goggles cell (Nils, 7-8).
**DONE WHEN** a stranger names "leather jacket", "cardigan", "anorak", "flat cap"; black-fill at 360 px = quiff / wide
+ peak / bob / braid.

### P5. Turnaround and acting poses  [A4.2, A4.3, A4.4, A4.7, A7]
**WRONG** (people-sheet): the 3/4 column is the front view squeezed (shoulders equal, chest and head frontal). The
profile has a pigeon chest, a hunched S-back and one plank arm. Front legs splay in an A with both feet out 40 deg.
Hands are 4-lobe mitts fanned outward. Poses: Anja's crossed wrists in all three cells = bound wrists; Seppo `call`
= a forearm across the trunk (sling); Maila `laugh` and Nils `shaken` = hands clasped at the crotch; all symmetrical.
**DO**
- 3/4: far shoulder 70 % of the near one, chest turned 35 deg, head with it (q 0.7), far arm half hidden.
- Profile: chest depth 0.11 H (girls 0.10), back near straight, the arm hanging with a 10 deg elbow bend.
- Stance: feet 0.12 H apart, toes out 12 deg, weight on one leg (hip tilt 3 deg, the other knee soft 8 deg).
- Hands: 3 lobes + thumb, relaxed curl, palm to the thigh.
- Poses: Anja rest = both hands in the pouch pocket; Anja laugh = one hand beside the mouth, shoulders up 6 px;
  Seppo call = hand cupped beside the mouth, elbow out; Seppo key = the key up in `pinch` at chest height, hand
  160 px (shot 9); Maila laugh = head back 8 deg, hand on Nils's sleeve; Nils third cell = helmet at the hip.
**DONE WHEN** far/near shoulder measures 0.65-0.75 in every 3/4; no wrist crosses a wrist, no forearm a trunk; no
two cells share a pose.

---

## SETS (Sonnet builder)

### S1. Nils's shoes: the second hook is a pair of bricks  [A2 prop table, A10 props sheet, A1]
**WRONG**: props-sheet PAIR / HIDDEN / EVIDENCE = brown blocks on dark slabs with 5 white pins (staplers). HIDDEN has
no moss, no stain. Shot 11 (sets-p2): the pair is a 40 px pale blob in a blue triangle (spec 270 px). Shot 25 @2 s:
no shoe at all, a brown mat. Shot 29: shoes about 120 px, cut by the right edge, on a bench that is 50 % blank white.
**DO** one model, 0.28 m long, six named parts: rounded toe cap with a scuff `#a8744a`; vamp and quarters `#8a5a36`
(PEOPLE lines 100-101; drop `#6a3a22`, tan must read on moss and grass); dark opening `#2e211c` with a tongue; 4 lace
crossings `#e0d4b8` 6-9 px and a bow; pale welt line `#c9a67a`; sole + 2.5 cm heel `#2a201a`. One shoe upright, the
other tipped 20 deg against it.
- 11: open on the pair through the pinned-back corner (enlarge the triangle to 0.55 m high x 0.50 wide); pair 270-300
  px wide centred (540, 1250), cold rim `#8fb4ec` from the north glow; then the pan to the faces (165 -> 200 px).
- 19: two sole-shaped flattened patches (heel + waist + sole), 380 px long, `#2e5a34`, no dew inside, dew dots 3-4 px
  all round, one blade springing back.
- 25: on their sides, 300 px, half under the torn moss edge (mat lifts 90 px); 2 soft tide-line patches `#2a1a12`
  60 %, never red; one sun shaft lands on them.
- 29: each shoe 360 px, whole, 60 px margins, centred on the kraft paper inside the lamp pool (r 0.5 m); crack lines,
  greyed laces, blank tag on string.
**DONE WHEN** a stranger says "a pair of shoes" in 11, 25, 29 and "where shoes stood" in 19; one pair, one colour in
all four; sizes measured.

### S2. The flat tent is a picnic blanket, and a flag stands in front of it  [A3 dead area, A5.7, A10, NEW: flag]
**WRONG**: shot 3: a cream square 35 % of the width on 55 % flat lawn, a bike cut by the left edge. Props "tent FLAT":
no humps, no slack ropes, no pole. Shots 20, 21, 33 and every S2 still: the towel = a hard white rectangle with one
blue bar, as big as the tent's gable = a flag / road sign; in 21 it stands in FRONT of the subject (about 300 px,
lower centre). Shot 5 @2.3 s: two brown shoe-like blocks on the canvas where the bare feet go (the shoes are gone).
**DO**
- FLAT state (SETS lines 196-197): canvas 0.15-0.35 m over 3 low rounded humps (0.5-0.6 m wide, 4-stop lit and shade
  side, no body detail), the back upright propping the west end at 35 deg (hump 0.45 m), ridge pole broken with a raw
  end `#f0dcb0`, 6 slack ropes snaking, one peg out, sod band along one edge, 8-10 soft fold wedges 20-40 px.
- Shot 3: tent 650 px wide centred (540, 1050); dead lawn 30 % at most: fire ring + coffee pot, both bikes whole with
  60 px margins, shore line + reeds + mist across the top 20 %, dew. End of the push: Nils's hand 150 px.
- Towel: soft terry 0.5 x 0.9 m folded over a sagging line, wavy lower edge, off-white `#d8d4c8`, 2 thin stripes
  `#6a8ab0`; 120 px at most in any frame; out of frame in 21 and 33, small at the far edge in 20.
- 5: delete the brown blocks. 21: Nils 600 px long centred (540, 1150), the carpenter's shoulder 25 % of the frame
  at most, at the left edge.
**DONE WHEN** shot 3 on the phone sheet = "a collapsed tent with something under it"; no white-and-blue rectangle in
any still; dead area measured 30 % or less.

### S3. From outside the tent is a white box  [A2 naming view, A10 stage flats]
**WRONG**: shot 2: a white slab with a red base among pines = a container; no mist, lake or reeds (the birds have
nowhere to burst from). Shot 33: a white billboard between grey stripes: seen square across the lake the long side
has no A outline. Shot 10: a glowing slab. Shot 18: a black bike wheel cut by the frame edge sits in front of the
falling tent, no mist rolls. Props collapse strip: a tent shrinking, no snap frame.
**DO**
- Canvas is cloth: ridge sags 5 cm mid-span, slopes concave 4 cm, eave scalloped 3 cm between guy points, seams 3 px
  with a 15 % shade side, pole tips 8 cm out of the ridge ends, taut ropes and pegs.
- Naming view: in every outside shot one gable triangle takes 25-35 % of the tent's width on screen. Shot 2: C (2.6,
  0.45, 3.6) -> T (-0.3, 0.8, 0.9); the lake wall with the killer (660 px, head near (640, 720)) centre, the door
  gable beside it; mist band 55 % `#d4e8f8` over the lowest 0.5 m; reeds and water edge in the outer 25 %; 9 birds
  60-110 px at 0.5 s. Shots 12, 32, 33, 34: swing the spit and its cameras about 30 deg east round the tent (near x
  +38, z 66) so the door gable shows; D2 sizes stay (tent 150 px in 12, 510 px in 33); sunlit canvas `#eef0f4`, gable
  in shade `#8aa4cc`.
- 18: no wheel over the tent (wheels 12 % of the frame at most, at an edge); pole break 150 px with a raw pale end;
  the mist bank's front = 3 soft rolling lobes (4-stop) crossing the canvas from 1.1 to 2.0 s.
- 10: a warm A-shape `#f8c470` -> `#d08a40` with the 4 silhouettes on the long slope; pines 20 % each edge at most;
  flat dark ground 25 % at most.
**DONE WHEN** every outside still, black-filled at 360 px, says "tent" (a triangle in the outline); shot 2 mean 25 %
or more; strip-18 shows the snap.

### S4. The three water wides are empty  [A3, A1 dead area, guide Part C reflections]
**WRONG**: 8 ("the gold lake opens up"): the lake is an 8 % strip, half the frame flat lawn, the far shore a flat
band. 28: 60 % flat orange-brown with a thin horizon = a clay field, not a dark lake; rings invisible at phone size.
12: reed ovals and blue blobs stand in front; the tent cannot be found.
**DO**
- 8: camera lower and toward the water: lake 30 % of the frame or more (y 620-1200); a glitter path `#fff0b8` 180 px
  wide of broken dashes; far shore = pines of uneven height + 2 islands; lit reeds one side; violet shadows `#5a4a7a`
  45 % from birch and figures across the grass (dead lawn 25 % at most); 2 swallows, gold motes; Nils and Maila heads
  180-220 px, rim `#ffd28a` on the lake side.
- 28: water `#1c2458` -> `#2a3470`; orange `#ffb050` only in the sky's lowest 6 % and as one broken streak 60 px
  wide; 3 rings, the largest 420 px wide at 2 s, lines 6-9 px, `#8fb0e8` on the light side and `#101838` on the dark;
  3 bubbles 20 px; dark reeds over the left 18 %; the kiosk bulb 14 px. Mean 24-30 %.
- 12: reeds only in the outer 20 % each side and the lowest 15 %; the tent (150 px, D2) is the brightest shape at
  (540, 1000) over a mist band, with a 35 % reflection; glint core 14 px + 60 px 4-point at (115, 1180).
**DONE WHEN** lake area in 8 measured 30 % or more; 28 is called "something sank in a dark lake"; in 12 the tent is
found first and the glint second at 360 px.

### S5. Forest floor and banks are flat colour with stickers  [guide Part C nature sets, A14, A3]
**WRONG**: 25: shrubs = dark discs with pink dots on flat bright green = lily pads on a pond; trunks = straight
orange stripes; @2 s a brown rectangle = a doormat. 13: 60 % flat dark green with two rhombi. 32, 34: the hummock is
a flat green ellipse in blue water = a lily pad.
**DO**
- 25: moss as 8-12 overlapping cushions 0.3-0.8 m (top `#6aa83a`, shade `#3e7a2e`, 4 stops); needle litter `#8a5a36`;
  3 roots; fern clumps; shrubs as irregular leaf clusters; tapered trunks with bark plates, grey-brown `#6a5a50` low;
  3 sun shafts landing as soft pools; the mat irregular 0.6 x 0.4 m, torn edge, 2 cm brown underlayer, root threads
  5 px.
- 13: grass tufts on the ground plane, dew dots, a puddle holding the pale sky, cones; prints are sole-shaped hollows
  (shadow on the side facing the light); near-black only beyond the second trunk row; dead area 30 % at most.
- 32, 34: an uneven mossy bank with tussocks, reed stems rising from the water round it, a wet mud edge and the
  lapping line.
**DONE WHEN** the phone sheet reads "forest floor", "wet grass at the forest edge", "a reedy bank".

### S6. The bike insert is a shuttlecock; the bikes are two rings and a box  [A2 prop table, A1 meaning part, A10]
**WRONG**: 5, 14, 26: straight top-down on a teal egg with a white skirt and a black stem; the ring is a small
circle. 9: two bikes head-on = unicycles, and the "already dark" forest edge is bright green with orange trunks.
Props sheet: wheels of two sizes, a box saddle, a box engine, hairline frame; no fork, mudguards, bars or headlamp.
**DO**
- Bike: equal 19-inch wheels, 10 spokes, chrome rims; telescopic fork; chrome mudguards; teardrop tank with cream
  knee panels and a filler cap; sprung saddle + pillion pad; engine with 5 fins, exhaust and silencer; handlebar
  0.62 m with grips and levers; round headlamp nacelle with glass and a chrome rim; kick stand.
- Insert: from the saddle side, 35 deg down: C (3.05, 1.35, -0.15) -> T (3.3, 0.98, 0.35). In frame: the handlebar
  across (760 px or more), the nacelle, a speedo dial (ticks, no numerals), the ignition ring 200 px with a black
  keyway 70 x 16 px (empty), or the key bow + leather tab 260 px (14); dew on chrome; grass and the tent corner behind.
- 9: bikes 30 deg off head-on; behind them under-canopy `#1e3a32`, trunks rim-lit `#d8783e` on the sun side only.
**DONE WHEN** at 360 px a stranger says "motorbike handlebars, the key is gone"; keyway measured 70 px or more.

### S7. The rooms are blank walls  [A10, A3, A8 light lands]
**WRONG**: 30: a blank cream wall over a green band, no door, frame or hall. 23, 24: a white void with a green
rectangle. 6: a flat brown gradient, then a beige wall with two blue rectangles and a 60 px gavel (props: two prisms).
31: boxes.
**DO**
- 30 (SETS lines 172-175): white frame 12 cm; birch door `#d6b47a` open 70 deg with brass handle and peephole; warm
  hall behind (lamp pool `#ffc878` r 250 px, a coat with rounded shoulders on a peg); the frosted window's cold patch
  across his chest and the cuffs; terrazzo speckle. Head 250-300 px at y 800, cuffs 400 px at y 1690. Cuffs on the
  props sheet: 2 hinged rings, 2 chain links, 5 ratchet ticks, 3 px highlight.
- 6: herringbone blocks 7 x 28 cm in perspective, a window-light parallelogram on the floor, 4 turned chair legs with
  contact shadows, his shoes on the spots of 5's feet (560, 1250). Gavel: turned head 9 x 5 cm with 2 dark bands
  `#4a2a1a`, tapered handle 22 cm, round block; 220 px.
- 23: iron bed with headboard bars, dented pillow, the barred window throwing its shape on the blanket, cabinet with
  kidney dish, glass with a bent straw, lily of the valley, clock 170 px, the leather jacket on the chair; face 330 px.
- 31: table with carafe, microphone, folders; 3 high-backed chairs; blind-slat stripes on the wall; the door's shaft.
**DONE WHEN** each room shows a key-light patch that lands and 3 story props at 360 px; blank wall 20 % at most.

---

## Notes outside the list

- Both libs: no "three details out of love" line under any sheet, no head-size measuring pass, no blade / lantern /
  key / cuffs on the props sheet. Add them with the fixes (brief checklist, guide A12).
- For the director (default in brackets): D1 puts the shadow on the lake slope, which a dead-centre foot-end camera
  sees edge-on, so F1 uses a 3/4 foot-end camera 44 deg round [keep]; a dead-centre view would need the shadow on the
  back gable (PEOPLE lines 153-154), which D1 ruled out. S3 swings the spit 30 deg east so the tent shows a gable in
  12 and 33 [do it; the tent itself stays where it is].
- Guide candidates (NEW): a white rectangle with one coloured bar reads as a flag or sign; a cast shadow on a low
  sloped canvas needs a kneeling owner, or its head lands above the ridge.

DESIGN: FIX 15
