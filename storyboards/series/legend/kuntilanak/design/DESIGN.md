# Kuntilanak, the nail: design (Opus 5.6, 21 Dec 2026, STORY v2): creature, people, room, light, build plan

Truth for the creature = `codex/kuntilanak-sheet.png` as corrected in section 7. hh = one stock head, k = px per hh, f = frames at 30 fps. Hexes before the mood
grade. No blood, no wound, no lettering, nobody undressed. Everything seeded.

## 1. ONE WOMAN, `turn` 0..1 (`folklore/cast/kuntilanak.mjs`, coded by Opus)
Mama and the Kuntilanak are ONE figure with one number, so nothing ever jumps: Mama = stock woman (0), the Kuntilanak = `tall` body, H 7.8 (1).
| turn | shots | what has changed |
|---|---|---|
| 0 | 1, 3, 13, 30-32, 33 | Mama: kind oval face, brown eyes |
| 0.15 | 2 | grey skin only round the nail, a hand-cut patch 0.35 hh |
| 0.25 | 4-7 | + `eye` L black edge to edge in 4 f; throat tremble 0.02 hh at 9 Hz with the cry |
| 0.4 | 9-11 | + `headTurn`: body still, head yaw to 170 deg in 40 f with two small stops; smile +25 % wider |
| 0.6 | 15-18 | + grey to the jaw, black nails 0 -> 0.45 hh, hair from hip to knee; frightened HUMAN eyes, one of them black |
| 1 | 21-29 | full: moon-grey skin #cfd3cc / #98a3a6, both eyes black with one cold glint, violet hollows, wide closed smile to the cheekbones, brows raised in pity |
**Hair** = the hero shape, one helper `kunHair(len, mode, t)`: 9 locks (#17131f, sheen #3a3352), each a tapered ribbon through `chain()` with chevron twist ticks every
0.5 hh, ends curling like roots; 5 wilted frangipani (#f1ead2, centre #d9a83a, brown edge). Modes: `side` (over one shoulder, neck free), `back`, `forward` (over the face, 21),
`trail` (on the floor, 22), `curtain` (hangs from above, both sides of the frame, 25-28). Always swaying, T 3 s, tips lag 8 f.
**Gown** #e9e4d6 / #bdb6b0 / #8f8a9c, tone-on-tone leaf pattern, wide sleeves, hem in 11 torn banana-leaf strips, green at the ends #3f5a45. Feet never seen; she glides.
**Hands**: stock mitten hand + four long tapering fingers (this creature only), nails #0b0a12. States: `open`, `point` (15), `close` (on a back, two layers, 28).
**Moves**: `rise` (22: straight up into the beams, hair last, 50 f), `hang` (27: head down, only the hair and one blink move), `drop` (28: 12 f down, settles in 8 f, bends over her), `soften` (29-30: turn 1 -> 0
happens on the cut, never a morph on screen).
Never: open mouth with teeth, a crawl, a jump at the camera, a woman out of a well.

## 2. THE LIVING SHADOW (`kunShadow(size, pose, t)`, the danger of the first 12 s)
One flat shape #241b3a at 78 % on the lamp-lit wall, edge wobble 3 px. It is ALWAYS the Kuntilanak's, whatever Mama does: tall, bent forward, 7 hair strings, long fingers.
Poses: `stand` (1), `fingers` spread 0..1 (1), `close` round the girl's own shadow (3), `slide` an arm along the wall (10), `sit` (13: folds down into a normal sitting shadow in 30 f), `walk` (16: upright,
one step ahead of them), `small` (33: the girl's size, two loose hair strings where her plaits were). In frame 0 at least 55 % of the frame height; its nearest finger ends a hand from the girl's hair.

## 3. PEOPLE (stock; new slots go into `stock/` with a README line and a proof board)
| who | base | new |
|---|---|---|
| girl, 9 | child `round`, SKIN.warmTan, calm face | hair `plaits2` (two short plaits, ribbon-free; `loose` 0..1 for the last shot: hair forward over one shoulder); garment `kebayaKid` (marigold blouse #e0a63a / #b87f26, rust sarong #a8452f / #7f3022, cream diamonds), bare feet |
| Mama, ~32 | woman `oval`, SKIN.warmTan | garment `kebaya` (jade #4f9a7f / #356e5b, scalloped edge, sarong #4a2f26 with ochre leaves #c08a3e); hair from section 1 |
Papa: voice, a far lantern (10-11), steps, lantern light through the wall (32). Not built.
| move | shots | note |
|---|---|---|
| `kneelBehind` (girl kneels, hands at neck height of a seated adult) | 1-3, 12-14 | `reachTo` the neck point; the comb via `holdProp` in the other hand, all the time until 17 |
| `sitMat` (woman seated, legs folded to one side) + `headTurn` | 1-13, 30-33 | |
| `thumbHold` (thumb on a point of another figure that moves) | 14-19 | contact by `gripTarget`, max drift 4 px |
| `pairWalk` (woman bent forward, child on tiptoe behind, one shared clock) | 16 | 3 steps, `walkTo` for both |
| `tinFlip` | 17 | hands only |
| `hugUp` (child, both arms round the neck of a bent figure) | 28, 29 | based on stock `embrace.mjs` |
| `combing` (12 f stroke, 10 f lift) | 12, 30, 31 | the comb's teeth stay in the hair |

## 4. THE ROOM, one set `kuntilanak-room` (`legend-kuntilanak-room.mjs` + bank entry)
4 x 5 m, stilt house, one real plan so the walk is true: mat + low table with the lamp in the middle, shelf with the tin on the far wall (3 steps away), window left with banana leaves (they move), plank door right with the ladder outside.
Woven bamboo wall #b98a4e / #8a6236 in herringbone, posts #5b3a28, floor slats #a87a48 with 8-14 px gaps of #120e1c, roof beams + palm thatch above. Story props: a water jar, a clay stove with a kettle, Papa's hat
on a peg (he is out), a small wooden doll with thread hair, a folded batik, three frangipani in a cup.
| view | shots | what |
|---|---|---|
| `LAMP` | 1, 3, 12, 13, 30, 33 | the hero two-shot, wall right behind for the shadow; the SAME camera in 1 and 33 |
| `NECK` | 2, 14, 29, 31 | very close, hair + neck + nail + fingers |
| `FACE` | 4-7, 15, 18, 32 | Mama big in front, the girl over her shoulder |
| `WALL` | 8-11 | the girl flat on the bamboo, the plank door a hand open right beside her (blue night, top of the ladder, one lantern far over the river), Mama's back in the middle distance |
| `LONG` | 16, 21-23 | low, the length of the room, floor gaps in front, beams above |
| `SHELF` | 17, 19, 20 | tin from above; the floor gap for the falling nail |
| `DARK` | 24-28 | the corner, moon stripes, black beams above |

## 5. PROPS AND LIGHT
**The nail** #4b4750 / #8d8794, square flat head 0.16 hh, shaft 0.5 hh, bent 25 deg after shot 2; `nail(out 0..1, bent)` is one helper for every view. The small one = 0.6 of it. Must be 70 px+ in
frame 0 and 33 (lamp glint on it). Fall: 2 bounces, 14 f + 9 f, then through the gap. Comb (dark wood, 14 teeth), tin (round, faded red #a33d2f), cloth indigo with three stitched loops: big, small, big.
| mood | shots | |
|---|---|---|
| lamp calm 0.2 | 13, 30 | honey gold, the brightest frames |
| lamp threat 0.6 | 1-12, 14-20, 31, 33 | gold pool, violet corners, the shadow; the flame dips with each tik |
| moon 1.0 | 21-29 | lamp out: blue stripes through the bamboo, her gown and face the only pale shapes |
| lantern 0.7 | 32 | a warm light swinging in stripes through the wall |
Mean luminance 28-40 % in the first 8 s.

## 6. SHARED pieces first (one helper each, proven on a strip before any shot)
1 `kunHair` (24 shots) · 2 `kunShadow` (9) · 3 `nail` + `thumbHold` (14) · 4 `turn` states of the face (20) · 5 the `LAMP` view with both seated people (8).
Build order: 1, 2, 4 by Opus (the creature); 3, 5, stock slots, room and props by builders; then shots. Biggest risks: fingers at the neck (two layers: thumb in front of the hair, fingers behind), the hug, hair weight (cap 700 KB svg a frame).

## 7. Corrections to the Codex art (checked 21 Dec 22:15 Berlin)
The sheet is the truth for her: hair with chevron twists, gown, black eyes, the shadow. Changes: wilted flowers with brown edges; hem stain dark #3f5a45; full hands always thumb + FOUR fingers (take the three big hands,
not the two figures); Mama wears the GREEN KEBAYA in every human and half-turned state, the white gown only at turn 1; head 3 less far: smile still human, skin half grey.
- **I1 = the target for frame 0**, nearly as painted (room, clothes, lamp, shadow, both faces). Changes: crop about 20 % tighter so the two fill the frame; the shadow's hand hangs over the GIRL's head, not Mama's; two fingers ON
  the nail head; the nail DARK iron with one lamp glint and 70 px+ (painted it is a pale speck); Mama's eyes on the girl.
- **I5 = target for the walk.** Changes: the thumb PRESSES the nail in at the hairline; the girl on tiptoe; the lamp low; shadow a step ahead.
- **I8:** framing and face size from `key-I8.try1.png`, light and stripes from `key-I8.png`. Mouth closed; the smile must still read as a smile upside down (corners toward the eyes); lamp fully out, no flame shape.
- **I9 = the last frame**, same camera as I1 to the pixel. The painted girl is a teenager: take age, face, size and blouse from I1 (9 years, much smaller than Mama), hair loose; the shadow is a SMALL one, the girl's size.
- The nail is too small in all four: the board shows it in its own close-up at 2.2, 32, 36, 71 and 75 s, and big in 1 and 33.
