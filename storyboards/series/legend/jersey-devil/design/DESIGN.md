# The Jersey Devil: creature + people design (Fable, 11 Dec 2026; matches STORY.md v2, shots 1-29)

Units: hh = one head height (stock unit). Frames at 30 fps, counted from each shot's first frame (STORY times are
estimates: rescale at the timing lock). Arm points `{ o: [out, up, fwd] }`: `out` is positive away from the body
for BOTH arms. Sheet: `design/CODEX-PROMPT.md` -> `design/codex/jd-sheet.png`.

## 1. The Devil (creature)

**Body: his own creature file (`cast/jersey-devil.mjs`, beside `cast/silbon.mjs`), not a makeStock identity.**
Why: goat legs, wings, tail, a horse head; no approved action fits. One uniform scale `s` (1 = full size).

| prop | his | note |
|---|---|---|
| H upright (poll) | 9.6 | 1.5 x the stock woman (6.4 = tall 7.8 / 1.22; if woman.mjs differs keep the ratio); horn tips 10.0 |
| shoulder / hip | 7.2 / 4.9 | Mother's cap reaches his chest, the girl's head his hip; trunk leans 15 deg forward |
| stifle / hock / fetlock | 3.9 / 2.1 / 0.5 | thigh 1.2, shin 1.9, cannon 1.7, hoof 0.34 wide x 0.30 high |
| sw / hw / chest depth | 0.55 / 0.42 / 0.9 | thin: belly tucks to 0.6 deep |
| neck / head | 1.6 / 1.9 x 0.75 | arched; muzzle 0.42 deep; rest pitch 55 deg down |
| ua / fa / hand | 0.9 / 0.9 / 0.75 | short, held up at the chest; armW 0.12 |
| crouched (hearth) | 4.4 | wing wrists 4.9, 3.4 wide |
| in the bundle | s 0.22 | only the hoof shows, 0.2 wide |

**Goat legs (for the checks):** the stifle bends FORWARD 0..70, the hock bends BACKWARD 0..95, never the other way,
never sideways. That is animal anatomy, not a broken human knee: he logs limb kind `goatLeg` and legcheck's
knee rule reads the stifle only. Haunch 0.5 wide, shin 0.20 -> 0.14, cannon 0.12. Hoof split 0.04 wide, 0.2 deep.

- Head: long horse skull shape under hide (never bone). Nostril comma 0.09, flares 30 % on each breath. Mouth
  line 0.9 from the muzzle tip, lipless. Horns: 0.6 along the curl, base 0.14, 5 bands (#5e5248). Ears: leaf
  0.7 x 0.2. Eyes: almond 0.20 x 0.09, outer corner up 12 deg, hot centre disc 0.05; no white, no brow line.
- Mouth states: `shut` · `scream` (jaw 40 deg, ONE upper row of 14 teeth 0.06 high #d9d0c0, inside #2a1424, no
  tongue, ears flat back, nostrils wide) · `cry` (jaw 14 deg, corners pulled down-back, teeth hidden, lower
  line quivers 0.02 every 4 f).
- Eye states: `glare` (rest) · `soft` (lid 25 % down, corner level, centre 0.04) · `wet` (soft + lower-lid arc
  #dfe9f5 0.03, centre dimmed 20 %) · `half` · `shut` · `sil` (head one flat #1a1422 shape, eyes + horn rims).
- Hands: palm 0.26 x 0.20; THREE claws 0.50 / 0.56 / 0.50, each ONE smooth curve 0.08 -> point, thumb 0.30. No
  knuckles, no nails, no segments; curl 0..60 bends the whole curve. Poses: `tuck`, `spread` (fan 30), `tick`.
- Wings: root at the shoulder blade (7.0). Bones 0.07 wide: humerus 1.6, radius 2.2, 4 fingers 2.6 / 3.2 / 3.0 /
  2.4, thumb hook 0.25. Spread: 6.4 each, span 13 hh (wider than the frame on purpose). Folded cloak: wrists
  at 7.9, hem at 3.8, 2.6 wide. Membrane: 4 panels, 3 branch veins each (#2a2133), 5 scallops 0.12 per panel,
  3 tears 0.2-0.4. Wings move by keyed fan angles (`fold` 0 .. `spread` 1), never free.
- Tail: 4.5 long from the hip back, 0.10 -> 0.04, fork = two bare prongs 0.22, 0.2 apart (no arrow head).
- Pattern: mane of 11 scalloped tufts 0.22-0.34, poll to withers, each 2 f late; chest + belly 6 rows of
  chevrons 0.12 wide, step 0.16 (#2a2133; off below k 60); 5 ember flecks in the mane from shot 12 on.

Colours: hide #3a2f45 / #2a2133 / #1a1422 · mane #4a3b52 · flecks #ff9a4a · horns #8a7a6a · eyes #ffb04a, centre
#fff0c0 · hooves #121018, shine #b9b4c8 · membrane #4b3a52 / #33263b · fog #cfe0f5 at 35 % · smoke #cfc8dc ·
rim: fire #f2a93b to shot 21, cold #9fb0e6 from 22. No red anywhere on him.

Layer order (back to front): far wing · tail · far leg · far arm · trunk · near leg · neck + mane · far ear,
far horn, skull, jaw, eye, near horn, near ear · near arm · near wing. `D.back` = far wing + tail, `D.front` =
near wing: people go between.

Every frame: breath 75 f (chest +2.5 %, wrists +0.04; 30 f after a scream) · one ear flick 12 deg in 3 f every
40-90 f (hash), ears aim at the last sound · tail wave 0.25 hh, 50 f, fork twitch 15 deg · one wing finger
4 deg every 60-110 f · eye centre size +-8 % on a 5 f hash. No blink except shots 13 and 29.

Never cute: eye at most 0.11 of the head length, never round, never bigger in `soft` / `wet`; no smile, ever;
head to body 1:5; no goatee, grin, cape.

**Shadow (shots 1-2):** the same rig, flat #1a1422 at 80 %, 1.6 x, sheared 8 deg away from the fire, hard edge,
size +-1.5 % on a 7 f hash. NO eyes on the wall. **Bundle:** 1.7 x 0.75, 3 wraps, garter ridges 0.08 apart,
diamond band 0.2 wide with 9 diamonds, fringe 14 x 0.1; cream #e9dcc0 / #c9b993, diamonds #6d7f9c. Open: 3.0
square. It bursts OPEN, never in two: one hole 0.4 with 5 yarn loops stays (seen in 6, 15, 28, 29).

Phone sizes: eye 26 px+ wide when his face acts (k 130+); scream teeth 8 px+; door hooves 70 px+ each.

## 2. His moves per shot (proof: `cast/jersey-devil-proof.mjs`, sheets M1-M7)

RISK = the 3 riskiest.
- 1 `riseShadow` (72 f, M1): neck + head leave the bundle's shadow blob (3.2 hh) from f 0, up 2.5 hh by f 12;
  f 12-40 the profile swings 50 deg to Mother; ear flick f 30. Fallback: none needed.
- 2 `wingsOpenShadow` (M1): on the word "devil" both wings fan 0 -> 1 in 10 f, span 11 hh on the wall,
  6 % overshoot, settle 8 f.
- 3 `hoofKick` (30 f, M2): bulges 0.15 at f 6 and f 12; hoof out 0.45 in 3 f at f 18, kicks twice.
- 4 `burst` + `scream` (60 f, M2) **RISK**: f 0-4 the wrap flies open; f 2-12 wing wrists punch up, wings at
  full size first; f 6-20 neck and head uncurl, body s 0.3 -> 0.8; f 20-24 head back 0.4; f 24-27 thrust,
  muzzle 0.6 from her face; hold. Hooves on the quilt 0.3 in front of her knees. s 1 by shot 5.
  Fallback: from behind the girl, wings fill the frame; cut at f 20 to the two heads.
- 5 `wheel` + `chimneyUp` (54 f, M3) **RISK**: turn 150 deg in 3 yaw steps of 4 f, tail whips the other way;
  3 hoof steps of 5 f over 6 hh; f 26-32 crouch, wings `fold`; f 32-44 leap, stretch 8 %, one down beat;
  wing hems leave the embers with a 0.1 ember edge + 5 smoke wisps; fork gone f 52. Fallback: hearth close,
  he enters mid leap at f 26: wings, hooves, tail only.
- 11 `flueScramble` (M3): no body. The tail fork hangs 0.5 below the flue throat f 20-34, yanked up in 3 f at
  the flare with one ember on it. Fallback: soot only.
- 12-13 `windowPress` (M5): 3/4 head, nose flat 0.08, fog disc 0.35 pulsing 45 f, `tick` claw taps at 12 f 30
  and f 38. 13: `glare` -> `soft` over 30 f as her hand rises, ears forward and 20 deg down, one 6 f blink,
  fog 60 f. 14: `glare` 2 f before the shutter.
- 19-20 `doorLean` (door set board): hooves enter the light at f 6 and f 16, 0.55 apart, shadows 0.8 into
  the room; door bows 0.06 over f 24-44. 20: kick, door jumps 0.08 for 2 f.
- 23-24 `dropIn` (30 f, M4): ash cloud 4 hh f 0-3; lands f 2-6, hock squash 10 %; `sil` to f 20, then cold rim.
  Clipped to the hearth opening; horns touch the lintel. `stepOut` (f 30-90): head ducks out f 30-42, hooves
  over the kerb f 42-52 and f 56-66, rises to 7.5 by f 80. Fallback: cut on the ash to him already out.
- 25 `rearScream` (72 f, M6): f 4-10 back 0.3; f 10-18 up to 9.6, wings 0 -> 1 (wrists, fingers 3 f late);
  f 18-22 head back; f 22-25 the head comes DOWN: muzzle 0.5 from her forehead, 0.25 from the iron; hold,
  head shake 0.03 every 2 f. Her plait and hem blow back 10 deg.
- 26 `cry` (60 f, M5 + M6): f 0-6 jaw 40 -> 22, shaking 3 deg; f 6-20 `cry` mouth, head sinks 0.3, ears out
  and down 30 deg, eyes `wet`; f 6-40 wings 1 -> 0.6; ONE drop runs 0.5 down the muzzle f 30-50.
- 28 `curlInLap` (66 f, M7) **RISK**: f 8-36 two steps past her far side, 0.4 clear; hip 4.9 -> 1.2, hocks
  folded under; f 40-52 head down onto the lap; f 46-66 far wing behind Mother to her shoulder, near wing in
  front to her waist (1.6); tail arc 2.5, fork 0.4 from the girl's foot. Fallback: start on Mother's close-up,
  his head enters from the frame edge.
- 29 `eyeOpen` (M5 + M7): `half` -> `shut` by f 15; at 63.5 s (f 27) open to 70 % in 5 f, iris 0.06 toward the
  girl over 8 f, centre +30 %, back to `glare` slant over the last 20 f; near ear turns to her f 40; jaw 6 deg
  in the last 12 f.

## 3. The people (makeStock)

Shared skin NEW `SKIN.fair` (if none exists): #f0c9a8 / #d9a888, nose #c48f72, blush #e08a78.

**Girl, 9**: `makeStock("child", { owner: "girl", head: "round", hair: "plait", garment: "nightshirt", palette:
"cream" })`, layers `freckles6`, `nightshirtClosed`, `toes` (start from `sister-nightshirt`). NEW preset
`girl-linen`: top #ece3cf / #c9bfa8, hair #5a3b2a / #3f2a20, ribbon #c9bfa8, shoe = skin. NEW child key
`hemLong` (hem 0.25 over the floor) only if `nightshirt` ends at the knee. Exprs: `wide`, `shout`, `tremble`,
fear, `tearful`; a smile state if the faces sheet has none (ADD `smile`).

**Mother Leeds**: woman oval / NEW hair `mobCap` / NEW face `worn` / blouse, NEW palette `madder`, layer
`wool` (the shawl, crossed). NEW preset `mother-mobcap`.
- `mobCap`: pouch 0.30 over the skull, 1.15 x head wide, band 0.06, frill 0.10 with 9 scallops ear to ear,
  ears covered, hair a 0.08 strip at the brow; back = pouch + nape gather. #f4efe2 / #d2cab6, hair #2a2230.
- `worn`: lids 30 % down, one shadow wedge under each eye (#d9a888), no lip colour, 2 fine lines. Not old.
- `madder`: shift #efe6d0, shawl #7a4a3a / #5a3428, skirt #3d3760 / #2b2647, bare feet.

| shots | girl | Mother |
|---|---|---|
| 1-4 | kneel + onSurface (bed), `holdBoth` bundle, smile -> `wide`; 4 `fallBack` | `headInBed`, expr `shut`, talk |
| 6-7 | kneel, reachTo floor, holdProp blanket; head turn 50 deg in 8 f | sit (bed edge), `handToMouth`, talk |
| 8-9 | run; reachTo dresser; INSERT (mittens only) horseshoe + hammer on the lintel; carry + throw 2 logs | sit, `rockBundle`, talk |
| 10-14 | `headInBed`; 14 kneel on the bed, reachTo shutter, `shout` | `headInBed` + NEW `arm` option (13) |
| 15-18 | stand, head turns; reachTo her skirt | sit, `rockBundle`; stand, walkTo door, `tearful`; reachTo bar |
| 20-23 | run, reachTo bar + door; 21 stand, `shut` -> `wide`; 23 INSERT rip | kneel, reachTo + `holdBoth` bucket, tip 110 deg in 14 f |
| 24-29 | run 2 steps, `holdBoth` horseshoe at 5.2 hh, `tremble`; lower to holdProp | kneel, `openArms`; reachTo shoulder; `lapHold` |

Stock ADDs (proof board `proof/leeds.mjs` + a README line each): `holdBoth` (the prop from the near grip, the
far mitten on its second grip) · `rockBundle` (on sit: forearms cradle 0.3 over the lap, mittens under the
folds, sway 4 deg, 60 f) · `handToMouth` (one arm of hideFace, eyes clear) · child `fallBack` (kneel to elbows,
trunk 70 deg back in 12 f, profile only) · `headInBed` option `arm` · `openArms` (kneel, both arms 0.85, 30
below level, palms up) · `lapHold` (woman kneel: near arm over his neck, far mitten on his poll, head roll 20,
rock 3 deg, 60 f). The lintel is out of her reach (7 hh): both horseshoe beats are hand inserts.

## 4. Contacts (first frame)

- Bundle: both her mittens under it, 0.9 apart, 1 f 0. Hoof exits between them, 0.2 clear, 3 f 18. Blanket
  leaves her mittens 4 f 6. Empty blanket: her mitten 6 f 20; in Mother's arms from 8 f 0.
- Horseshoe: her near mitten 8 f 14; on the lintel 8 f 30, blows f 36 and f 46; ripped off 23 f 40; both
  mittens on the two branches 0.35 apart, points up, 25 f 0; one hand at the hip by 28 f 10; 29 shakes 0.02.
- Logs: released 8 f 56 and f 66. Shutter: mitten on its edge 14 f 8, shut f 12.
- Mother's hand and the glass: NEVER touch; stops 0.15 away at 13 f 50. His claw on the glass 12 f 30.
- Skirt: girl's mitten 18 f 6 (pinch fold 0.2). Bar: Mother 18 f 20, out f 34; girl 20 f 10, in f 14, kick f 22.
- Bucket: handle 20 f 30; both hands 22 f 0; water lands f 10.
- Mother's mitten flat on the girl's near shoulder, 0.05 overlap: 27 f 8.
- Blanket over his poll and horns (two bumps, ears out): 28 f 34. Head on her lap f 48. Her cheek on it 29 f 0.
- He never touches the girl or the iron: 0.25 clear in 25-28.

## 5. Stock used vs added; glitches

Used: child round / plait / nightshirt / cream, `freckles6`, `nightshirtClosed`, `toes`, `wool`, `headInBed`,
`tearful`, `shut`, child states, kneel, sit, run, walkTo, turnTo, reachTo, holdProp, carry, onSurface, the door
bar prop. Added: `SKIN.fair`, `mobCap`, `worn`, `madder`, `hemLong`?, 2 presets, the 7 ADDs above.

1. Goat legs: fixed bone lengths, hooves foot-locked, hock angle clamped; never blend two leg poses through
   a straight leg; log `goatLeg` so the checks do not read a back-bent knee.
2. Wings through bodies: people always between `D.back` and `D.front`; a keep-out disc 0.6 hh round each
   human head clips the membrane; wings only by fan keys.
3. The lap: ONE authored pose, fixed order: far wing · Mother · his neck + head · blanket · her near arm and
   head · near wing. His head is pinned to her lap point and rocks with her as one. No solving between rigs.
4. Burst: wings and body share the hip pivot while s grows; her mittens stay on the blanket, never on him.

Asks to DESIGN-SETS: hearth opening 4.2 wide x 4.0 high, throat 1.6; window glass 1.3 x 1.5; door gap 0.25;
ceiling 10.4+ at mid floor (if lower he rears to ceiling - 0.4 and the horns shake the herbs).

Open questions (default): plait down the back as on the sheet (no: the stock side plait) · eyes on the wall
shadow (no) · tail in shot 11 (yes) · hair blown by the scream (yes: breath, not a sound mark) · `wool` cannot
cross on the woman (then ADD layer `shawlCross`).
