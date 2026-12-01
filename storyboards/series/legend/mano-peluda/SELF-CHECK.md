# La Mano Peluda: design self-check v1 (Opus, 1 Dec 2026)

Sheets in the producer's project files, `videos/folklore-legend/mano-peluda/design/`:
- `design-sheet-v1.jpg`: all 28 cells.
- `frame0-v1.jpg`, `heldmoment-v1.jpg`: full size, 1080x1920.
- `frame0-strip-v1.jpg`: 12 fps over 0-2.5 s.
- `hand-poses-v1.jpg`, `people-v1.jpg`, `sets-v1.jpg`.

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
  - The hand is human-scale (about 20 cm) against the bed leg, the sock and the floor props.
- YES: faces appealing and consistent.
  - Big almond eyes with two catchlights, brows that act, the same features in front, 3/4 and side views (cells 18-20).
  - Fear, held breath, relief and sleep each read in their own head (cell 19).
- YES: sets are real places.
  - One perspective camera per set; beds, nightstand, backpack and toy truck stand on the tile floor with contact shadows.
  - Under the bed: the bed leg on its foot with a shadow; the props lie in the moon stripe.
- YES: light is painted and motivated.
  - Three named sources in every room shot: the votive (warm pool), the moon through iron bars and a half shutter (cold stripe), the hallway door gap.
  - The four light states are cells 23-26.
  - The first 8 s are navy-dark under the bed but never black: the moon stripe and the candle spill keep the floor lit.
- YES: colour.
  - One palette per scene: moon blue-violet plus candle amber.
  - The hand (brown fur, white bandage) reads against both the lit tiles and the dark slot.
  - Silhouette test: hand, foot, kids and cat stay distinct.
- YES: nothing looks weird for the wrong reason, after this pass's fixes.
  - The hand is staged side-on or front-3/4 only; from straight behind, the bandaged stump read as a face.
  - The "thief" rise was redone palm-to-camera: it had read as a hedgehog.
  - Blanket faceting fixed: the cloth blur had been rendered at low resolution.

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
  - Four thick, short, rounded fingers plus the thumb; one dark tapered claw each.
  - No knuckle lines or creases. The detail is in the fur tufts and the bandage.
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
  - There is no separate head-turn burst; the four turnaround views stand in for it.

## House rules
- YES: no lettering in any frame (no `<text>` in the lib or the scene). Labels are only under the cells, drawn by the sheet builder.
- YES: deterministic. Seeded `jit` / hash only, no Math.random, no clock; `draw(t)` returns identical SVG on repeat calls.
- YES: frame 0 is a strong, weird image that asks a question.
  - From under the bed: a hairy hand on its fingertips walks toward a child's foot hanging in a striped sock.
  - Its moon shadow is twice its length; the threat sits big in the lower half of the frame.

## Three details out of love, per sheet

**design-sheet-v1**
1. Tomi's other striped sock lies lost in the dark under his bed (cell 2, bottom right); that is why one foot is half-bare.
2. A glass of water and a hair tie sit on Valeria's side of the nightstand, next to the votive.
3. Papel picado over the window, cut in geometric holes, left up from a fiesta.

**frame0-v1**
1. The moon stripe prints the window bars on the waxed tiles, and the hand's shadow stretches long and thin across it.
2. A broken red crayon and a marble lie in the moonlight; Tomi's green plastic dinosaur is on its side.
3. The bedspread fringe hangs in 250 single tassels that sway, so the edge of the dark breathes.

**heldmoment-v1**
1. The Saltillo stripes bend over the five finger ridges, so you read the hand only through the weave.
2. Her head sinks into the pillow with a soft dent and a shadow under it.
3. The red ribbon bow at the end of her braid lies on the pillow.

**frame0-strip-v1**
1. The toes curl and uncurl inside the sock while the hand is still far away.
2. The hand walks a real five-leg gait (index, middle, ring, pinky, thumb on a fixed seeded rhythm), never all fingers at once.
3. The loose end of the bandage at the cut wrist trails and sways behind it.

**hand-poses-v1**
1. The cut wrist is wrapped in an old bandage tied with a dark cord, frayed threads at the loose end: the thief's hand.
2. The grey palm skin shows through on the rise and the reach poses, so it is unmistakably a human hand under the fur.
3. In "sense" the fur bristles up along the back like a cat's, the moment it notices Valeria.

**people-v1**
1. Tomi wears one red-and-white striped sock; the other is under his bed.
2. Valeria's pyjamas have small stars and rolled-up cuffs.
3. One of the cat's ear tips is bent over, so it is one particular cat, and it is the same cat in the hallway.

**sets-v1**
1. The half-open wooden shutter cuts the moonlight, so only part of the window lights the floor.
2. Old scratch marks on the hallway door at cat height: the cat has done this before.
3. The two headboards are painted by hand, each with a red flower, one teal and one orange.

## Unsure / for the reviewer
- The brief's F1 says "bare foot"; the story says "it touched his sock". Frame 0 shows the striped sock on the hanging foot (the other sock is lost under the bed).
- Frame 0's camera sits under Valeria's bed and looks across the moonlit gap to Tomi's bed. Valeria's bed rail and fringe frame the top.
- The beds stand 0.74 m apart so that Valeria can reach across the gap for the flip.
- Blankets are heightfields with a slight blur. The near-camera Saltillo diamond still shows its stepped weave, which is intended but close to blocky.
- The climb (cell 2) and the punch-in (cell 1) are the weakest hand reads: the hand is smaller and darker there than in frame 0.
- The drum (cell 5) cast shadow is heavy.
- This sheet has not had a Fable review yet; that is the next step under the design brief.
