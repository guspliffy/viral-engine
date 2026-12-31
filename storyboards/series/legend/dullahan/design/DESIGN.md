# The Dullahan: design (Opus 5.6, 22 Dec 2026, STORY v2 locked): rider, family, cottage, the three frozen sounds

Truth for the rider = `codex/dul-sheet.png` once painted (corrections go in section 7 and win over the pictures). Hexes before the mood grade. No blood, no wound, no lettering. HANDS: simple mittens
with one clear thumb, no finger lines, no nails, also his (Jonny 22 Dec).

## 1. THE RIDER (`folklore/cast/dullahan.mjs`, coded by Opus)
Two bodies that act apart: the BODY is a patient servant, the HEAD is the one who enjoys it.
| part | design |
|---|---|
| head | 1.35 x a grown man's head; gaunt: very broad sharp cheekbones, sunken cheeks, narrow bony chin, no nose but two slits; skin #cdd6b4 / #9fae8d stretched like a drum over the bones, blue-grey mould spots at the temples. Never round, never goofy (first Codex sheet) |
| grin | from ear to ear, long, narrow, uneven teeth #efe9cf with dark gaps; closes only in shot 29 |
| eyes | huge, round, lidless #f3f0d0, deep in black hollows, one bigger than the other, pinprick pupils; each eye races on its own (`dartEyes`, seeded, 5-8 jumps a second); they stand still only in 27 and 36 |
| hair | long, straw-pale #d9cf9a / #a4975f, twisted into one rope where the fist holds it; the head swings on it like a lamp |
| light | the head glows cold green-white #c4ecd0; it lights every face near it. `throb(bpm)` in 25-26 |
| collar | a high dark collar with a grey lace ring round NOTHING: a clean black hole, never a stump |
| body | 7.6 heads tall, narrow; bottle-green-black riding coat #1c2b2a / #111b1c, two rows of tarnished buttons, wet hem, tall boots |
| arm | the holding arm grows: 1x at the door, up to 4x inside (`chain()`, one long soft bend, sleeve wrinkles repeat, never a second elbow) |
| horse | big, black #171a26 with a blue rim, mane like smoke, no glowing eyes; try the Dark River horse body first |
**Moves:** `bendIn` (1) · `swingLook` (4) · `pullOut` (5, 18) · `lampWalk` (12) · `sinkUnder` (14) · `chestFill` + call (20) · `feelWall` (21) · `listen` (25) · `eyesLock` (27) · `lunge` (28) · `grinClose` (29) · `rideOff` (31).
Never: a zombie, a pumpkin, a cute talking head, a blade, a whip.

## 2. PEOPLE (stock, `fine: true`; new slots go into `stock/` with a README line and a proof board)
| who | base | new |
|---|---|---|
| Kate, 10 | child, 5.1 heads, freckles, square chin with a dimple | one thick chestnut-red braid over the left shoulder #9c4a2c / #6d2f1e; blue wool dress #3f6286 / #2a4562, cream apron, bare feet |
| Tom, 6 | child, 4.6 heads | sandy tousled hair, long cream nightshirt with one mended elbow |
| Grandma Kate | elder, very straight back | THE SAME chin, freckles and braid over the same shoulder, white #e9e4d6; grey dress; for 21-31 her Sunday coat, deep wine red #8e2a3a / #5f1a28, six buttons: the strongest colour of the film, and only hers |
Two Kates must read in shot 8 without a word: same pose, same head turn, same frame, braids mirrored in light.
Moves: `slamHalf` (5), `earTell` (7), `pushDown` (10), `underTable` (13-17), `buttonUp` (21), `chinLift` (22), `heartHands` (25-26), `gripWrist` (28), `runHug` (32, pose library).

## 3. THE COTTAGE, one set `dul-cottage` (one real plan)
Half-door in the north wall, small window right of it, pendulum clock between window and hearth, hearth on the east side with Grandma's chair, table in the middle with a cloth, box bed in the west wall, dresser with plates opposite the hearth.
Door, window, clock and fire can be in one frame. **Start from the Irish cottages we have** (`legend-changeling-sets*.mjs` with its `halfDoor`, `legend-banshee-sets.mjs`), dressed with `dressSet` + `lightRoom`.
| view | shots |
|---|---|
| `DOOR-IN` (Kate's side, the open top half) | 1, 2, 5, 11, 12, 20 |
| `OVER-COLLAR` (from the rider into the room) | 3, 4 |
| `WINDOW-CLOCK` | 6, 7, 23, 34, 35 |
| `HEARTH` | 8, 9, 10, 20b, 21, 22, 32, 33 |
| `UNDER-TABLE` | 13-19 |
| `ROOM` (Grandma, head, Kate at the wall) | 24-29 |
| `DOOR-OUT` (from the doorstep into the yard) | 30, 31 |
| `KATE-FRONT` | 36 |
Loved things: two cups with the same painted K, Grandma's and Kate's height marks side by side on the dresser, a St Brigid's cross of rushes over the door, Tom's carved horse on the bed, stockings on a line.

## 4. THE THREE FROZEN SOUNDS (shared helper first: `stillness.mjs`)
`still(kind, t)` returns the time each thing should use: it runs until the call, slows to zero in 4 frames and holds. Everything drawn from that time freezes by itself and starts again when released.
- **rain** (freezes at 0.9 s, 82 s): 60-90 drops in three depths, big glass beads 18-40 px with one glint, never lines while they stand. Released in 31 by the horse (`burst` where it passes).
- **fire** (43.8 s): flames keep shape and light, edges get a glassy highlight; embers hang in the air.
- **clock** (52.8 s): pendulum stops at its far side, never in the middle, so it reads as stopped.
While something is frozen, something else in the frame must move (breath, eyes, cloth, candle).

## 5. LIGHT
Warm fire #f0a24a against his cold green-white; who is lit cold is in danger. 1-20: warm room, cold door. 21-22: warmest frames, his hand cold in the back. 23-29: fire light stands still, his throb is the only moving light. 30-31: moon
blue, her coat red. 32: all warm. 34-36: warm drains out of Kate's face from below. Mean luminance 28-40 % in the first 8 s, never under 22 %.

## 6. RISKS, proven on a strip before any shot
1 head in fist (hair rope, 14 shots: `gripTarget`) · 2 the long arm (12, 14, 21, 25, 28) · 3 darting eyes readable at phone size · 4 head laid on her chest without a cut line (25-27) · 5 hands round his wrist (28) · 6 two riders on one horse (31).

## 7. Corrections after the Codex pictures (these win over the pictures)
Truth for the rider = `dul-sheet.png`: the gaunt head, the twisted hair rope over the fist, the empty lace collar, ten coat buttons. Truth for the room and the opening = `key-I1.png`.
- **Head:** always the face of the sheet, long and narrow, sunken cheeks, never a round or friendly one. Mouth-shut head 5 keeps the sunken cheeks and the dark eye rings (else it reads as an alien).
- **Arm:** the over-long arm is the sheet's lower-left one, WITHOUT the lace at its end (lace only on the collar). In 7 and I7 it comes from the door in one unbroken curve; I7's short funnel is wrong.
- **Horse:** no tassels, no patterned blanket; plain dark saddle. The head rests on his knee.
- **I1:** clock gets hands (story times). Nearer: head and Kate's face fill the middle, her feet are cut off. Hanging drops = clean round beads, no rain lines behind them.
- **I4:** camera fully under the table (no room above it); the chin almost touches the stone; the arm goes up and out of the picture past the table edge.
- **I7:** from the waist up; his ear lies on Grandma's heart, the eyes rest for the first time; Kate's hand lies on her own chest. The fire is already standing still (glass flames), the drops hang outside the door.
- **I8:** Grandma sits in front of him, hands in her lap (she does not hold the reins). Behind them a clear, drop-free tunnel their size through the hanging beads. No tree, no flowers.
- **Grandma is OLD:** about 75, deep lines round eyes and mouth, thin white braid, a little bent, small. I7 and I8 paint her as a young woman with white hair: wrong. Freckles stay (the likeness with Kate).
- **Sunday coat:** plain wine red, six buttons, no embroidery, the same in every shot.
- **Sky:** rain and dark clouds in every view until the ride away; the moon only comes out in 30 (I8). I4 and I7 show a clear moon: wrong.
