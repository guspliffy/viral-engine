# La Sayona: design (Opus 5.6, 22 Dec 2026, STORY v2): creature, people, car, light, build plan

Truth for the creature = `codex/sayona-sheet.png` as corrected in section 7. hh = one stock head, k = px per hh, f = frames at 30 fps. Hexes before the mood grade. No blood, no wound, no lettering on
anything (radio dial, phone, number plate stay blank). Hands of everybody: one simple shape + thumb (Jonny, 1 + 22 Dec). Everything seeded.

## 1. ONE WOMAN, two numbers (`folklore/cast/sayona.mjs`, coded by Opus)
`true` 0..1 = lovely face -> bone face. `teeth` 0..5 = long teeth, a float: 2.4 = the third is 40 % down. Same head outline, hair and veil for both faces, so a reflection always sits exactly on her head.
- **Lovely:** tall body (H 6.6), long oval face, skin #c58a5c / #9c6641, dark almond eyes, lips #7d1f2c, waves of black hair #15121c with sheen #38304f over one shoulder.
- **Bone:** #e6dcc0 / #b59f7c, violet eye hollows #2c2240 each with one amber point #ffb347 (0.05 hh, it moves: that is her look), nose gap, an even row of short teeth.
- **The teeth are the film's counter.** Five upper front teeth. Order: 1 middle, 2 left, 3 right, 4 far left, 5 far right. Each: thin, slightly curved, #f3ead0 with an amber root #c48f4a and a dark outline, 0.09 hh wide,
  from the lip to the chin edge (0.42 hh). Down: 9 f with a tremble before it; up: 14 f with a stick half way. In the counter close-ups each tooth is 40 px+ wide. Always countable: never two overlapping, gaps 0.03 hh.
- **Jaw** 0..1: the bone jaw hangs open to 2.4 hh (shot 26), hinge under the ear, the veil opens like moth wings behind it.
- **Black lace veil** #1b1626: scalloped edge, moth motif every 0.35 hh, drawn as holes; it hangs through `chain()`, sways with the car. **Dress** bone-ash shift #ded5c3 / #b3a898 / #857b80 with a thin woven grid; long train
  (shot 9: 5 hh of it out of the door, `chain()`, T 0.7 s).
Never: fangs in the corners, blood, red eyes, a scream face, a woman climbing.

## 2. THE GLASS (`sayGlass(kind, state)`): one helper for every reflection
Until shot 18 the bone face exists ONLY in glass: `mirror` (1, 3, 17, 18), `sideWindow` (8, 15, 16), `rearWindow` (9), `windscreenFog` (13), later `coffeePot` (32, bulged). It clips to the glass, adds one flat blue sheen strip, and moves on its
own: the woman in the seat never does what the reflection does (that is the scare). The mirror is 1.9 hh wide, chrome frame, and can be turned (`mirrorTilt` 0..1: to the roof in 6, back down in 17).

## 3. PEOPLE (stock, `fine: true`, `live()`; new slots go into `stock/` with a README line and a proof board)
| who | base | new |
|---|---|---|
| father, ~38 | man, skin #b97f55 / #92603c | hair `combed`, face `stubble` + a sweat state, garment `shirtRolled` (teal #2f7f86 / #235e68), lipstick mark #7d1f2c on the collar, ring on / off |
| girl, 8 | child `round`, same skin | hair `bunches` (dark curls, two yellow ties), garment `pyjamaStar` (#e8b23c / #bd8829, white stars), striped blanket (rust #a5452f, cream, green #4f7a55) |
| mother, ~35 | woman `oval`, same skin | hair `pinned`, garment `cardigan` (coral over a white dress), phone in hand |
| the doll | prop, 0.9 hh | red wool hair, green dress, the lipstick kiss on its white cheek; states whole / in the jaw (bends round the teeth, seams open, stuffing) / five round holes |
| move | shots | note |
|---|---|---|
| `driveSit` (two hands or one on the wheel, small road shake shared by all) | 1-22 | the car's shake is ONE function of t for people, seats, maracas and charm |
| `ringDrop` | 2 | hand + ring only, 0.45 of the frame width |
| `peek` / `blanketOff` (child rises from under the blanket) | 4, 7, 10-14 | |
| `mirrorTurn` (father up, girl down) | 6, 17 | contact by `gripTarget` |
| `wipe` (sleeve over the fogged glass) | 13 | the wiped arc takes the skull with it |
| `climbBetween` (child from the back seat to between the front seats) | 17, 20, 26 | |
| `dollPush` (both arms) + `hugSide` (father holds child) | 26, 28 | |

## 4. SETS
**`sayona-car`**, one real plan (front bench, back bench, windscreen, mirror in the middle, driver on the LEFT seen from behind = on the RIGHT seen from the front). Wine-red vinyl #7a2734 / #551b2a, cream piping, chrome, a radio with
an amber dial of FIVE light bars (one goes out with every lie: it says the same as the teeth and the music), two tiny maracas on a string at the mirror, rear ashtray with a lid in the back of the front bench, driver's side.
| view | shots | what |
|---|---|---|
| `BACK` | 1, 3, 5, 6, 17 | between the two heads, looking forward; mirror big in the middle; road and moon in the windscreen. The hero view |
| `FRONT` | 5, 12, 14-16, 18, 21-24, 27 | through the windscreen, him right, her left, the girl between them |
| `REAR` | 4, 7, 10, 11, 29 | the back seat, blanket, doll, ashtray |
| `SIDE` | 8, 13, 15 | her side window as black glass, very close |
| `HOOD` | 25, 26, 28 | from the bonnet, wider: the jaw as high as the roof |
**`sayona-road`** (9, 19, 28): moon with halo, waist-high silver-green grass that moves in bands, straight pale road, two moriche palms; 19 from above: the pale track the car cuts. A re-tint of an existing grass set if one fits.
**`sayona-kitchen`** (31-34): blue and white tiles, checked cloth, chillies, the radio, sunrise in the window. First look at the bank's kitchens (Kuchisake, Yule Cat). **Door** (30): half a wall, warm light, bougainvillea.

## 5. LIGHT
| mood | shots | |
|---|---|---|
| radio amber 0.45 | 1-13 | amber from below (dial), cold blue from outside; faces stay bright, 30 % + mean luminance in the first 8 s |
| threat 0.8 | 14-18 | the dial has gone dark bar by bar: blue takes over, one warm rim on the girl |
| black drive 1.0 | 19, 20 | headlights out, moon only |
| relief 0.4 | 21-24 | bars come back, warm |
| peak 1.0 | 25, 26 | dial dead; moon through the lace: moth-shaped spots of light over everybody |
| dawn 0.1 | 28-30 | rose and grey |
| kitchen 0.0 | 31-34 | the brightest, warmest frames of the film, that is the horror |

## 6. SHARED pieces first (one helper each, proven on a strip before any shot)
1 `sayona.mjs` (28 shots) · 2 `sayGlass` (13) · 3 the car, view `BACK` and `FRONT` in grey boxes beside keys I1 and I4 (22) · 4 `driveSit` + one car shake (22) · 5 the radio dial (12) · 6 the doll's three states (8).
Build: 1, 2 by Opus; 3-6, slots, kitchen by builders; then shots. Biggest risks: three faces in the FRONT view at 270+ px each; the climb between the seats (hide the legs behind the bench); hands on wheel and mirror.

## 7. Corrections to the Codex art (looked at 22 Dec, ~10:00 Berlin)
Truth for her = `codex/sayona-sheet.png` (veil with moths, woven dress, waves of hair, the counting row 0-1-2-4-5). Tooth shape from `sayona-sheet.try2.png` (thinner, scarier), tooth COUNT from the first sheet.
- **Hands everywhere:** the scenes draw stumps and fists. Always the stock simple hand: one shape + thumb.
- **I1 = target for frame 0**, nearly as painted. Changes: the mirror skull starts with an EVEN SHORT row (painted a little too long, else the first growing tooth has no effect); her eyes look at us; the dial has five clear light bars.
- **I4:** crop at 74 % from the top (the red bench at the bottom makes no sense); three faces 25 % bigger; the skull in the side window 40 % brighter and as big as her own head; the girl looks at her father, one tear.
- **I5:** face, teeth and light as painted, but she is INSIDE, leaning over from her seat, face twice as big; the mirror behind them is turned to the roof again or cropped.
- **I7:** as painted from the back seat is BETTER than my camera from outside: the girl, the doll and the jaw read at once. Take it as the target for shot 26 (view `BACK`); the jaw may open 30 % wider, tooth tips stay clear of her hands.
  `HOOD` is then needed only for 25 and 28.
- **I9 = target for 31-34.** The pot stands beside her, fine, but 40 % bigger in its own shot (32). In the pot at 32 an even short row; the jaw opens only in the last half second. The doll has FIVE holes.
