# La Mano Peluda: design self-check v2 (Opus, 1 Dec 2026)

v2 answers Fable R1 (`FABLE-R1.md`, FIX 13); each item and how it was fixed is in `FABLE-R1-FIXES.md`. The v1 sheets stay next to the v2 sheets.

Sheets in the producer's project files, `videos/folklore-legend/mano-peluda/design/`:
- `design-sheet-v2.jpg`: cells 0-28 (cell 22, the small-pose grid, is replaced by cells 29-37).
- `frame0-v2.jpg`, `heldmoment-v2.jpg`: full size, 1080x1920.
- `frame0-strip-v2.jpg`: 12 fps over 0-2.5 s.
- `hand-poses-v2.jpg`: one pose per cell (29-37) plus the poses in use. `people-v2.jpg` adds Valeria's body poses (cell 28). `sets-v2.jpg`.
- The v1 files are unchanged.

Source:
- `tools/svg2d/lib/legend-mano.mjs`: the library. Its header documents the API, the frame order, the cameras and the light states.
- `tools/svg2d/scenes/mano-sheet.mjs`: one still per second, cell = t. `SHOTS` has the labels; `t >= 100` gives the frame 0 strip.

Director change (1 Dec), all in place:
- The first 10.5 s stay in the bedroom on the threat (cells 0-4).
- Set (d), the moonlit wall, is dropped.
- The hand pose "sense" is added: cell 11, and the hand-poses grid.

Checklist from `docs/rules/design-brief.md` (2595116).

## Appealing + realistic within the style
- YES: believable proportions.
  - One head/body ratio per kid, the same on every sheet (both kids are drawn by one `kidBody` rig).
  - Arms come from `attachedArm` (scaled), the neck from `attachedNeck`.
  - The hand is rebuilt to the R1 numbers: fingers 0.65-0.85 of the palm width, thick and blunt; about 28 cm wrist to tip in frame 0.
  - Tomi has a child's proportions (head 1/5 of height, legs 45 %). Valeria's are unchanged.
- YES: faces appealing and consistent.
  - Big almond eyes with two catchlights, brows that act, the same features in front, 3/4 and side views (cells 18-20).
  - Fear, held breath, relief and sleep each read in their own head (cell 19).
- YES: sets are real places.
  - One perspective camera per set; beds, nightstand, backpack and toy truck stand on the tile floor with contact shadows.
  - Under the bed: the bed leg on its foot with a shadow; the props lie in the moon stripe.
- YES: light is painted and motivated.
  - Three named sources in every room shot: the votive (warm pool), the moon through iron bars and a half shutter (cold stripe), the hallway door gap.
  - The four light states are cells 23-26.
  - v2 is brighter. Only the slot under a bed is near black; the floor is warm terracotta, and the walls are moonlit whitewash.
- YES: colour.
  - One palette per scene: moon blue-violet plus candle amber.
  - The hand (brown fur, white bandage) reads against both the lit tiles and the dark slot.
  - Silhouette test: hand, foot, kids and cat stay distinct.
- YES: nothing looks weird for the wrong reason, after this pass's fixes.
  - The hand is staged side-on or front-3/4 only; from straight behind, the bandaged stump read as a face.
  - The "thief" rise was redone palm-to-camera: it had read as a hedgehog.
  - v2: blankets are crisp (no blur). The light is a separate blurred shade layer plus a highlight layer, clipped to the cloth, so stripes keep hard edges and still bend over bodies and ridges.
  - v2: room walls behind the camera are clipped at a near plane. They had been smearing dark polygons over the frame.

## Loving detail
- YES: hero shots carry the biggest budget.
  - Frame 0: waxed tiles with grout and scuffs, the moon stripe with bar shadows, a reflection streak, dust bunnies, a marble, a broken crayon, Tomi's dinosaur, 250 fringe tassels, the long moon shadow of the hand.
  - Held moment: the Saltillo weave bending over five finger ridges, the turned-down hem, the head sunk into the pillow, the braid with its ribbon.
- YES: every room tells who lives there.
  - Bedroom: backpack, toy truck, lucha mask, papel picado, painted headboards with a flower, votive, glass of water and hair tie, dinosaur fleece.
  - Under the bed: the lost sock, the dinosaur, the crayon.
  - Hallway: a lamp table, the Talavera edge, scratch marks on the door.
- YES: three love details per sheet (below).

## Simple hands
- YES: the kids' hands use `attachedArm` with the default simple look: one silhouette and a thumb, no knuckles or nails.
- YES: the creature hand keeps that rule's spirit, as OPTIONS-v1 asks: "a big fur-covered silhouette, 4 thick fingers, dark claw tips".
  - Four thick, blunt fingers plus the thumb. Each nail is one dark cap over the last 20 %, with no highlight line.
  - The underside is one tone with one soft pad shadow.
  - No knuckle lines or creases. The detail is in 12-16 curved locks of 3-5 strands and in the stained bandage.
  - The fingers are separate because the hand walks on them; they are thick (4 cm), never thin.
- YES: the detail is in what the hand does. Nine poses, each with ground contact or a contact target:
  - walk (5-leg gait), drum, rise, climb (gripping the bed leg), reach (fingertip on the sock top);
  - feel, retreat, sense, rest.

## Characters act
- YES: acting params.
  - Kids: turn, tilt, lookX / lookY, blink, fear, hold (breath), breath, talk, relief, sleep; braid ang / sway; arm poses.
  - Cat: walk / sit / stretch / dive / curl / scratch / meow.
  - Hand: walk phase, drum phase, reach, curl per finger, bristle, a swaying loose bandage end, a cast shadow.
  - The blanket: tuck, breath, the lump, finger ridges, crawl.
- YES: frame 0 moves within 0.3 s and keeps moving. The strip shows:
  - the hand travelling toward the foot (about 14 cm over 2.5 s) on its 5-leg gait;
  - the toes twitching from 0.3 s;
  - the fringe swaying.
- YES: heads and necks stay attached (`attachedNeck`; cells 18-20, front / 3/4 / side / back).
- YES: Valeria's body poses are in cell 28 (tuck, listen, lean, lie back). Her six acting heads differ at phone size (cell 19).
- YES: the cat is one continuous silhouette, with no outlines between body, legs and tail.
  - There is no separate head-turn burst; the four turnaround views stand in for it.

## House rules
- YES: no lettering in any frame (no `<text>` in the lib or the scene). Labels are only under the cells, drawn by the sheet builder.
- YES: deterministic. Seeded `jit` / hash only, no Math.random, no clock; `draw(t)` returns identical SVG on repeat calls.
- YES: frame 0 is a strong, weird image that asks a question.
  - v2: from under Tomi's bed. His striped sock hangs near, top left, and a big hairy hand crosses the moon stripe toward us on its fingertips.
  - The hand's five digits are fanned with blunt black nails, and the candle catches the fingers.

## Three details out of love, per sheet (v2)

**design-sheet-v2**
1. Valeria's eyes peek over the sarape hem at the foot-end lump (cell 3), and the Saltillo diamond swells over the cat.
2. In the flip (cell 12), she braces one hand on the nightstand by the votive while the other closes on a fold of the dino fleece over the sock.
3. The lucha mask hangs on a nail above Tomi's headboard in every light state.

**frame0-v2**
1. Tomi's other sock lies lost on the tiles near the camera; one foot hangs in its pair above.
2. The plastic sauropod stands by Valeria's slippers, paired neatly at her bed: she keeps the rules.
3. Five blunt black nail caps lead the hand, and the candle picks out the near side of each finger.

**heldmoment-v2**
1. The hem rises over her two shoulders and dips round her neck.
2. The weave's stripes bend in crisp steps over five knuckle ridges, lit amber on the candle side.
3. The red ribbon on her braid lies on the pillow, behind her ear.

**frame0-strip-v2**
1. The hand comes on toward the camera for the whole 2.5 s, its fingers stepping in a fixed gait.
2. The toes twitch in the hanging sock from 0.3 s.
3. The hand's shadow runs ahead of it across the tiles.

**hand-poses-v2**
1. One pose per cell, at sheet size: walk, drum, rise, climb, reach, feel, retreat, sense, rest.
2. The bandage is stained linen tied with a dark cord, its loose end trailing.
3. In "sense" (cell 11) the index lifts toward Valeria's bed.

**people-v2**
1. Tomi has a six-year-old's big head, one bare foot and one sock; his elbow is folded on the pillow.
2. Valeria's six heads: fear, held breath, relief, listening, whisper, asleep.
3. The cat's bent ear tip is the same in the turnaround, the dive and the hallway.

**sets-v2**
1. The hallway door has two raised panels, an iron latch, the dark gap and old scratch marks at cat height.
2. The moon prints the window bars on the tiles between the beds.
3. The papel picado still hangs in the corner from a fiesta.

## Unsure / for the reviewer (v2)
- Frame 0: the hand centre is at about y 1000, not 800-950, because the near-floor cap and that centre cannot both hold at this camera height (see `FABLE-R1-FIXES.md` #2).
- Cell 3: the face is about 20 % of the frame width, so the cat lump stays in frame.
- The dino fleece (cells 8, 13) shades in soft patches where the body turns from the candle. It is crisp but blotchier than the Saltillo.
- The wide frame (23-26) does not show the door itself, only its light.
- The lean and lie-back body poses (cell 28) are the standing rig rotated.
- Fingers stay thicker than Fable's 0.24 W (about 0.35 W), because thin fingers read as spider legs.
