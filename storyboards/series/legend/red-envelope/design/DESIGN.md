# The Red Envelope: design (Opus 5.6, 22 Dec 2026, STORY v2): creature, people, rooms, light, build plan

Truth for the creature = `codex/bride-sheet.png` as corrected in section 7. hh = one stock head, k = px per hh, f = frames at 30 fps. Hexes before the mood grade.
No lettering and no Chinese characters anywhere, no blood. Everything seeded. **RED (#c4232b family) belongs to Mei only:** envelope, dress, sash, a sleeve that turns to paper. Lanterns in the lane are ochre and amber.

## 1. THE PAPER BRIDE (`folklore/cast/paper-bride.mjs`, coded by Opus)
A doll of bamboo and folded paper, H 6.6, always stiff: she never bends like a person, she FOLDS, tilts and slides. The painted lips never move, also when she speaks (`talk` off).
| part | what |
|---|---|
| face | flat cream sheet #f3e6cf / #d9c3a0, two creases, edge standing off at the jaw with dark behind; painted brows, big painted eyes that follow the person she wants (pupils only, 2 px steps), cheek discs #e58a86, small closed red smile |
| hair | cut black paper #17131f / #3a3352, two wings + bun, gold paper flowers #e0ad3c; **the gap in her left wing** = the lock in the envelope |
| dress | red #c4232b / #8f1722 / #5e0f1c, sharp pleats, cut-gold peonies, clouds, scallops; white paper-lace cape; short veil thrown back |
| gloves | plump white cloth #f4efe4 / #c9c2b6, thumb + one soft shape (stock simple hand), gold bangles; bamboo #b98a4e shows at wrist, neck, hem |
States, one helper each: `flat(s)` 0..1 slides over the floor under the door (11, 13); `unfold(u)` 0..1 in zigzag order shoes, skirt, body, sleeves, face, 60 f with four stops (16); `stand` + `tilt`, `reach` (all);
`sit` (5-6); `crumple(c)` 0..1..0 of the face only, 24 f in, 30 f out, then one painted tear (27); `burn(b)` 0..1 a seeded ember line #ffb347 climbs from the hem with a black edge behind it, scraps lift off (32-33).
Moving: she glides 0.25 hh, stops, rustles; every stop = one dry rustle and a 3 f shiver of all paper edges. Seen from the side she is nearly flat.

## 2. "PAPER" ON A LIVING PERSON (shared piece, `paperOver(person, p, from)`; Opus)
A front that runs over a stock person: behind it skin becomes cream sheet with creases, cloth becomes pleated paper, the face half gets painted brow, eye, cheek disc and smile; the front is a jagged creased edge, 6-8 px, with 2-3 small folds jumping ahead.
Lin: `from` = ring finger: 14 fold line · 17 finger · 18 hand to upper arm, sleeve turns red · 19-22 shoulder · 23-27 half the face · 28 back to 0 in 40 f. Jun: only in 35, the whole man, in his OWN ochre and cream (never red).
Fire on a paper arm (22) and on Jun's cuff (35) = the same ember line as `burn`.

## 3. PEOPLE (stock, `fine: true`, simple hands)
| who | base | identity |
|---|---|---|
| Jun, 24 | man `fine`, short hair with a loose strand | cream collarless shirt, sleeves rolled #efe3c8 / #cbb993, ochre waistcoat #c08a3e / #8f6328, indigo trousers, cloth shoes; skin #e3b98f / #c4936a |
| Lin, 23 | woman `oval` rounder, one braid over the shoulder | sky-blue high-collared blouse with white plum blossoms #6fa9cf / #4a7fa8, teal skirt |
| Mother, ~50 | woman, grey in the bun, two soft lines (never a hag) | dark plum jacket, grey skirt, a white flower in the hair (mourning) |
| Father, ~55 | man, grey, silent | dark blue jacket |
Moves from the library: `crouch`, `kneelOne`, `hug`, `beg`, `bow`, `reachTo`, `holdProp`. New: `ringOn` (his hand slides a ring on hers), `pullRing`, `lampSwing`.

## 4. SETS
**A. Lane (shots 1-10)** = bank `pskin-market-lane` views s2-lane-track / s2-stall / s2-whisk, lanterns turned amber, + ONE new view group `family-door`: double doors that open, warm room behind, the bride's chair, fire bowl, paper house and shoes.
**B. `red-envelope-home` (shots 11-35), new.** One real room 4 x 4 m: plank walls honey brown, round low table with the brass lamp, two bowls, shelf with jars, paper lattice window with moon, a pot of white narcissus, bed mat behind a curtain,
plank door with a gap of 4 cm at the floor. The door is BEHIND Lin's hug view, so she can't see it.
| view | shots | what |
|---|---|---|
| `GAP` | 11, 13 | floor level, the gap and the red corner big in front, the couple behind |
| `TWO` | 12, 26 | the proposal: he on one knee left, the woman right; the SAME camera in both |
| `HUG` | 14-16 | the couple big in front, the door and ceiling behind |
| `HAND` | 17, 18, 21, 22 | very close at the lamp |
| `FACE` | 19, 20, 23-25, 27, 28 | faces, she behind his ear |
| `DOOR` | 29-32 | toward the door, mother in it |
| `LAST` | 34, 35 | same lens, same distance as frame 0 |

## 5. PROPS AND LIGHT
Envelope (gold edge, no signs), gold ring (70 px+ whenever it matters, one glint), lock with red thread, oil lamp, fire bowl, paper house + shoes. The ring: palm 2, fist 8 + 10, held up 12, Lin 14-28, glove 28-32, floor 33.
| mood | shots |
|---|---|
| lane night 0.6, amber pools, violet shadows; the family's door = the one warm place | 1-10 |
| home calm 0.2, honey gold, the brightest frames | 11-15, 28 |
| home threat 0.7, lamp dips with each rustle, violet corners | 16-27, 29-31 |
| fire 0.9, orange from below | 32-33 |
| after 0.5, moon blue + a few embers | 34-35 |
Mean luminance 28-40 % in the first 8 s.

## 6. SHARED pieces first (each proven on a strip before any shot)
1 paper bride with all states · 2 `paperOver` · 3 ember line (`burn`) · 4 `TWO` camera with both proposals · 5 frame 0 and the last frame side by side. 1-3 by Opus. Biggest risks: half face in 23 must read at once; glove on hand in 1 (two layers: thumb over, palm under);
the unfolding must look like paper, never like a growing woman; the last frame must be understood with the sound off.

## 7. Corrections to the Codex art (checked 22 Dec 08:52 Berlin)
The sheet is the truth for her: face with its two fold lines, long veil (keep it), lace cape, gold peony dress on a bamboo hem, mitten gloves, the zigzag unfolding, the crumpled and the burning face, the half-paper woman. Changes: add **the gap in her left hair wing** (missing in the art,
the story needs it in shots 1 and 3); no arrows, no moon.
- **I1** = target for frame 0 from `key-I1b.png` (see RESULTS.md); in `key-I1.png` Jun looks at her, that is wrong. His eyes stay on the envelope, the glove lies fully on his hand.
- **I4** = target for the unfolding, nearly as painted. Changes: only two arms at Jun's waist (the painted one has a stray forearm); Lin's face deeper in his neck; the door open only as a gap at the floor, she came in UNDER it.
- **I6** = target for the second proposal and for the room. Changes: Mei looks DOWN at Jun; Lin's half face bigger in the picture; the ring held higher. Shot 12 has the same camera with Lin in Mei's place.
- **I8** = the last frame. Changes: ear, neck and forearm are paper too; Lin's hand is one simple shape; the fire line three times as thick with a black edge behind it, and it moves; the scraps are red ash, falling; the lamp is out (it was thrown): the light is moon + the ember line; no lamp on the table.
- Hands: gloves as painted; Jun's and Lin's hands lose their finger lines (stock simple hand).
