# La Tunda: design (Opus 5.6, 22 Dec 2026, STORY v3): the copy, the family, three daylight places, build plan

Truth for shape and colour = `codex/tunda-sheet.png` once painted (corrections go in section 8). hh = one stock head, f = frames at 30 fps. No blood, no wound, no stump, no lettering. Everything seeded.

## 1. LA TUNDA (`folklore/cast/tunda.mjs`, coded by Opus on the same body as Mama)
One figure, one number `slip` 0..1: 0 = Mama, 0.3 = + whisk leg + one arm, 0.7 = wreath of hands, 1 = the walking roots. The FACE NEVER CHANGES: the same smile in every state.
| part | numbers |
|---|---|
| whisk leg | left leg from the hem down. Turned shaft 0.34 hh wide, 7 rings, 3 rows of notches, star head 0.8 hh wide with 8 ridges; #8a4b2a / #6b371f, light #b9743f, wet mud on the lower third. `turn(t)`: 60 deg in 10 f, back in 14 f, mud foam round it |
| extra arm | shoulder UNDER the shawl edge, never in the open; same skin, same cream sleeve as the others; comes out in 12 f, goes back in 18 f. It must read as meant, never as a glitch: slow, big, in the light, a full hand |
| wreath (23) | 9 arms on `chain()`, 3 front ones skin, 6 back ones turning to ringed wood from the wrist inwards; they rise one after the other, 5 f apart, each stops at its own angle; palms open to us |
| true shape (28-30) | Mama's upper body at 0.55 of the frame height; under the skirt 10 arching wooden legs (stilt roots, ringed like the whisk, star heads), oysters, moss, 3 crabs. Gait: 3 legs lift, 7 stand; the lift is slow, the stamp 4 f + 3 px shake |
| sinking (30) | legs spread and stiffen, skirt folds into leaves, face turns into the light spots between leaves, last thing seen = the smile, 20 f |
| copying lips (25) | same mouth shapes as Luz, 3 f late, no sound |
Eyes: normal warm brown with the light point, always. What is wrong is that she blinks every 7 s and always both lids at the same speed.
Never: teeth, claws, an ugly face, an angry face, a jump at the camera, fast flailing arms.

## 2. THE FAMILY (stock bodies, `fine: true`, simple mitten hands; new slots go into `stock/`)
| who | base | new |
|---|---|---|
| Mama, 32 | woman, skin #7a4a30 / #59321f | headwrap coral + yellow dots, cream ruffled blouse, ochre shawl, turquoise skirt with 2 flower bands, gold hoops. Real Mama from shot 12 on: shawl GONE (it stays on the washing line). Real Mama never wears the shawl in 10-12 either |
| Nilo, 6 | child, 4.6 heads | tight curls, sun-yellow shirt with one darned patch, blue shorts, sandals |
| Luz, 10 | child, 5.1 heads | two puffs with coral beads, rose-red dress with white dots, sandals |
| Abuela, 65 | elder | white short curls, violet dress, 2 sticks |
| godfather | man | straw hat, checked shirt; dog = a slim yellow farm dog (new, small part) |
**The shawl is a clue:** only the copy wears it (it hides the arms). Nobody says it.
Skin light: key from above (sun through leaves), warm bounce from the mud, never grey shadows on dark skin: shadow tone #59321f to #4a2636, rim #ffcf7a.

## 3. PLACES (all new; into the set bank afterwards)
| set | views | loved things |
|---|---|---|
| `tunda-mangrove` (clearing, noon) | CLOSE-2 (2, 4, 8), DOWN (1 = frame 0), PRINTS (3, 9), FACE (5, 6, 27), FIST (7), SANDALS (13), COMB (14-18), PULL (19-22), WREATH (23), WALK-BACK (24-26), ROOTS (28, 29) | hanging sandals (30, no pair complete), red fiddler crabs waving, a kingfisher, oysters on the roots, leaf ribs, light spots that wander |
| `tunda-landing` (house on stilts + bank + shallow water) | HOME (10, 11), TWO-PATHS from above (12), BANK (30, 31), WATER (32) | canoe with a painted eye, washing line with the ochre shawl (10-12) and an EMPTY line (30-32), chicken, drum with rope lacing, tiny sandals missing in the row by the steps |
| `tunda-kitchen` (golden afternoon) | TABLE (33, 34, 36), WINDOW (35) | turquoise boards, enamel pots, plantains, four cups that do not match, the broken whisk, the empty hook for the shawl |
Shot 36 = the staging of shot 2 (same three hands), kitchen behind it, then down to the camera of shot 1: the last frame = frame 0 on the kitchen floor.
DOWN (frame 0, hook 2, no Codex picture; crop of `codex/key-I1.png` right half, lower third + the leg on the sheet lead): camera 25 cm above the mud, hem at y 520, whisk leg x 600, from the hem to y 1500, 210 px wide, star head 330 px, in full sun, drawn at its most detailed; the bare foot x 330, a third darker; Nilo's sandals y 1500-1700 in front. The whisk must be read in half a second on a phone: nothing else sharp in the middle.
Water moves in every shot that shows it (paper rule). Air: pollen motes and leaf shadows.

## 4. LIGHT AND COLOUR (daylight: a first for this channel)
| mood | shots | |
|---|---|---|
| sweet 0.2 | 1-9 | green-gold noon, warm rim, one cold teal patch under her skirt |
| home 0 | 10-12 | the brightest picture, turquoise and coral |
| too still 0.5 | 13-22 | the same noon, light spots stop wandering when she counts (17) |
| slip 0.8 | 23-30 | sun behind her, long hard shafts, colours harder, still day |
| relief 0.1 | 31, 33 | gold |
| wrong 0.6 | 32, 34-36 | the gold stays, only the shadows turn teal |
Mean luminance 40-55 %. The danger is always in the light, never hidden in the dark.

## 5. SHARED PIECES first (each proven on a strip before any shot)
1 Mama/Tunda face + shawl + 2-3 arms (19 shots) · 2 whisk leg + foam (9) · 3 the shrimp + leaf (9) · 4 star + foot prints, water filling them (4) · 5 hand in hand / sleeve grip of the children (7) · 6 the drum (4) · 7 the wreath + roots on `chain()` (6).
Biggest risks: the third arm reads as a mistake (2, 4, 34, 36: slow entrance, full light, Nilo's eyes go to it); shrimp in the fingers (`holdProp`); the hands coming apart (20).

## 6. REUSE
Stock bodies, pose library (hug, holdHands, kneel, runTo), `hold.mjs`, `life.mjs` live() + chain(), `talk.mjs`, `finish.mjs` (dressSet, lightRoom, castShadow, motes), `dress()` wood/bark for the legs. The Lusca's moving water if it fits the bank. No bank set fits.

## 7. MUSIC for the build
`sound/tune.py` + `sound/marimba/` (University of Iowa samples, free for any use) play every counted number at an exact pitch: the board gives the word times, the notes land on them. Drum, seeds and strings: soundgen recipes per section
(happy home, pulse 40-56.6, roots, hug), levelled once; the pulse is one file, never a loop of two. Whisk-in-mud and whisk-in-chocolate = the same rhythm. Avoid the sounds Jonny hears as old PotatoBrawl.

## 8. Corrections after the Codex pictures (22 Dec 2026; the pictures lead for shape, colour and pattern, this list wins where they differ)
- **Hands:** three in all (2, 4, 34, 36), as in `key-I1.png` and `key-I8.png`. The sheet, I4 and I7 show FOUR: ignore. Shot 21 grows to four on purpose, shot 23 to nine.
- **I1 = shot 2** (hook 2: frame 0 is the leg). Nilo a head smaller and rounder (he is 6, painted about 8). The leg stays in the light here too: we have just seen it.
- **Sheet:** the real Mama wears NO shawl (our clue). True shape: legs arch out and up like stilt roots (high knees, uneven heights), not straight columns; colour a step towards the pink-brown of the roots, so one looks twice.
- **I4:** the two children's HANDS come apart in the middle of the picture, 150 px+; Luz does not hold the sleeve. The hanging sandals are single ones, all different, never pairs. Shawl hands stay hidden here except the one on his shoulder.
- **I5:** as painted, 30 % closer, so her face is a third of the width; every arm visibly comes from under the shawl, none from behind the headwrap; Luz is already pulling him.
- **I7:** as painted, one leg stamping down right beside the children.
- **I8:** the camera a little higher; the third arm clearly from under the shawl; the shrimp twice as big; no chocolate moustache (it reads as a real one), a light foam dot on his nose instead.
- Hands without finger lines (simple mitten hands), also where the pictures show fingers.
