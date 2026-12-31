# The Deacon of Dark River: design (Opus 5.6, 22 Dec 2026, STORY v2): creature, people, sets, light, build plan

Truth for the deacon and the horse = `codex/deacon-sheet.png` as corrected in section 8. hh = one stock head. Hexes before the mood grade. No blood, no flesh, no wound:
the bone is clean like a washed stone. No lettering. SIMPLE HANDS everywhere (one shape, clear thumb, short lobes, no lines, no nails; also in every close-up). Everything seeded.

## 1. THE DEACON (`folklore/cast/deacon.mjs`, coded by Opus; body = stock man + own head)
Skin river blue-grey #b9c9cf / #8fa5b1, eyes milky blue #c9e0e6 with a small dark pupil, he never blinks. Wet hair #1c1e2b / #39425c in pointed strands to the chin, a drop at the tips. Black wool coat #22243a / #15172a,
high collar, one row of silver buttons #b8c4cf, white neckcloth, wide flat black hat, one strand of brown river weed.
**The head is the hero, one head seen at any yaw:** front half = a loving young face; back half = bare skull #ece6d2 / #bdb39a with one fine crack; the hair hangs round it like a torn curtain.
| state | shots | note |
|---|---|---|
| `side`, bone toward her | 1, 25 | face, hard line, bone all in one profile |
| `front`, hat on / off | 2, 11, 17 | the face alone; gentle; bone never seen from the front |
| `back` -> turning, yaw 180 -> 110 in 60 f | 7 | the skull fills the frame, a cheek comes round |
| `mute`: mouth tries, nothing comes | 18 | jaw 0.1 hh, 3 tries, sad brows |
**His face is always tender.** He loves her; that is the horror. Never a snarl, a lunge, claws or glowing eyes. **He is always wet:** `runWater()` streams #7fc3c9 down the coat, drops fall from hat, cuffs and chin in every shot.
**Drag** (`dragBack`): hips first, arms and hair last, 26 f; used in 13 and, with her, in 25.

## 2. FAXI (`folklore/cast/faxi.mjs`)
Small strong Icelandic horse, slate #3a4562 / #28304a, very long silver mane and tail #dfe6ea / #a9b7c6 in chevron locks on `chain()`, ice on the legs. Views: side gallop (1, 3), legs and saddle with the spade (3), leap (10).
The gallop is one 14 f clock; riders bounce on the same clock, 3 f late. Riding contacts: `legend-erlking-people.mjs` (EP.ride, seat and hand anchors) is the model; take its numbers, not its people.
Most ride shots are waist up: spend the leg work on shots 3 and 10 only.

## 3. PEOPLE (stock, `fine: true`; new slots go into `stock/` with a README line)
| who | base | new |
|---|---|---|
| Gudrun, ~20 | woman, fair skin, freckles, round face | hair `plaitsLong` copper #c9793a / #97532a; garment `peysa`: blue wool dress #2c4a78 / #1e3357, silver clasp belt, cream zigzag at the neck |
| his sister, ~9 | child, hair `plait`, garment `nightshawl` (both in stock) | palette `faxa`: dark hair #2a2430, cream, grey-brown shawl; his long face, but rosy |
Moves: hug from behind on the horse (1, 4, 8) and standing (25) = ONE pose solved once, roles swapped; forehead on the door (17), listen at the door, lift a bolt, slip into a coat, pull at a collar, hang on a bell rope, run in snow (`runDeep`).

## 4. THE RED COAT (`redCoat(state, t)`, the hero prop, #d1382f / #96231f, white fur edge; the only strong red in the film)
| state | shots |
|---|---|
| `oneArm`: her left arm in, the rest flies like a flag, one empty sleeve | 1-11 |
| `tight`: a red band between two fists; then torn, the LEFT sleeve stays on her arm | 12, 13 |
| `overArm`: wet, on his arm, water runs off the hem | 17 |
| `lying`: on the step, buttoned, round, one arm hole empty; sinks flat in 20 f | 21 |
| `worn`: on her; the empty hole at her LEFT side; tightens (hem and collar creep in 0.1 hh a second) | 21-23 |
| `shared`: his two arms come out and close round her waist | 24 (finger, then hand), 25 |
The torn sleeve on her left arm is in EVERY shot from 13 on. The coat he brings back has one sleeve: check it in 17, 21, 22, 23.

## 5. SETS (3; grey boxes beside the key pictures first)
**A `dark-river-ride`** (1-10): three parallax bands (far snow mountains, near bank with black birches, cracked ice #35506e with black water), a huge moon #f3e6b8. Views: `SIDE` (1, 3; the moon stands still behind the heads), `FACES` (2, 4, 6, 8), `NECK` (7),
`UNDER` the ice (5), `FAR` with the small church (9), `ABOVE` the gap + the farmhouse window with the girl (10).
**B `dark-river-churchyard`** (11-15, 21-25): a tiny black wooden church with white cross and open porch, bell rope and bell visible; the double grave 6 steps from it; leaning crosses with snow caps; the farmhouse door with one step 10 steps away. One true plan,
because the last shot looks from the step over the grave to the church. Grave states: `open` (11), `closing` (13), `lifting` (14, 15), `open again, one pillow pressed, one smooth` (24, 25).
**C `dark-river-door`** (16-20, 23): the inside of the farmhouse, one wall: plank door with bolt and a ragged gap, wood panels, herbs, lamp, a row of wool socks, two bowls on the table. The walls, herbs and hearth of `legend-yule-sets.mjs` (`drawBadstofa`) are the start.
View `SPLIT` (17): the door seen from its edge, lamp gold left, moon blue right.

## 6. LIGHT
| mood | shots | |
|---|---|---|
| moon, tender | 1-6, 8 | silver and violet, warm skin, the red coat glows |
| moon, cold | 7, 9-15, 21, 22, 24, 25 | teal and ink blue; the bone the palest thing in the frame |
| lamp | 16-20, 23 | gold pool, violet corners; it shrinks when the water comes in |
Mean luminance 28-40 % in the first 8 s. The moon stands right behind the heads in the first and last shot: same camera, same size, same place.

## 7. SHARED pieces first (each on a strip before any shot)
1 the deacon's head, all yaws · 2 the hug, solved for both role orders · 3 `redCoat` · 4 `runWater` · 5 Faxi's gallop clock · 6 grave states + snow lift · 7 bell + rope.
1, 2, 3, 5 by Opus; 4, 6, 7, stock slots, sets by builders. Way of working: the Kuntilanak one (the designers code the movement themselves; no wave of slice builders).
**Biggest risks:** arms in the hug (two layers, both orders), the coat on moving bodies, the torn sleeve's continuity, horse legs (hide them: waist-up framings).

## 8. Corrections to the Codex art
Checked 22 Dec 09:20 Berlin. The sheet is the truth for him and Faxi (knitted zigzag borders on coat and saddle cloth included). Hands come from the rule in the header, never from the pictures.
- **Him:** bone only from the crown to the nape, no bare neck bone (the painted vertebra goes: closed by the collar); river weed always on his LEFT shoulder; no reins in his hands when he holds hers (2, 10).
- **I1 = target for frame 0**, nearly as painted. Changes: crop to the hips up so the two heads are 25-30 % bigger; both her arms show round him (left red, right blue); the empty sleeve flies; whole cracked ice, not floes, until shot 10.
- **I4 = target for 11.** Changes: the coat still hangs from her left arm; the bell rope reaches down to her height, two steps from her.
- **I6 = target for 17.** Changes: crop from the waist up so the two faces are big; the torn sleeve is ONE clean red sleeve with a ragged top edge; the sister pulls harder; the skull's lower edge clean, no drip shape.
- **I8 = target for 25.** Changes: NO hat (lost in shot 6), two plaits, same crop, moon and head places as I1; his cheek on her back; the grave as wide as in I4, with one pressed and one smooth pillow, close at the lower left;
  the church twice as big so the girl on the rope reads; the coat has only ONE sleeve, his bare wet arm comes out of the empty hole.
- Order of the coat in 17-25: always the same bright red and zigzag hem as in I6 and I8 (I1 and I4 are plain red: add the zigzag hem there too).
