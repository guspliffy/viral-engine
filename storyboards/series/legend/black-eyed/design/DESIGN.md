# The Black-Eyed Children: design (Opus 5.6, 21 Dec 2026, STORY v2): the two children, people, hall, light, build plan

Truth for the two children = `codex/bek-sheet.png` once painted (corrections go in section 7). hh = one stock head, f = frames at 30 fps. Hexes before the mood grade. No blood, no lettering, everybody
fully dressed. Everything seeded.

## 1. THE BOY AND THE GIRL (`folklore/cast/black-eyed.mjs`, coded by Opus, on the stock child bodies)
Danger comes from stillness and from doing things together. They are the only figures WITHOUT `live()` breathing: held poses, then one move at one speed, both at the same frame.
| part | boy (11, 5.2 heads) | girl (6, 4.6 heads) |
|---|---|---|
| skin | #d3dbe6 / #97a5bd, grey-violet hollows | same |
| eyes | #06060c lid to lid, one cold glint that never moves with the head; no blink until shot 36 | same |
| hair | wet-black bowl cut, low brow | ash-white #cfd0d8 / #8f93a8, two curtains |
| clothes | brown wool coat, horn buttons, sleeves too short #4a352c / #2f211d, grey scarf, buttoned boots | grey-violet coat, much too big #6f6a8c / #4b4768, long wool skirt, bare feet |
| snow | on hair, shoulders, lashes; seeded flakes, never melts, never falls off | same |
**Moves:** `tiltPair` (both heads 14 deg to the same side in 10 f, no settle) · `lateSmile` (starts 8 f AFTER the last word, closed, 30 % too wide) · `eyesTo` (black eyes can't show a look, so the HEAD turns 6 deg and
the glint slides) · `palmAir` (4) · `scream` (10: jaw 1.6x down in 8 f, black without teeth, five ink lines from the eyes) · `phoneMime` (24: hand at the ear, lips on Mom's timing) · `takeHand` (33) · `leadAway` (35, back view).
**Frost ferns** `frost(points, grow 0..1, seed)`: one branching helper, #bfe0ee / #8fbfd6, for hems, fingertips, the air pane (4), handprints outside the glass (10), June's hand (19-21).
Never: teeth, claws, crawling, a jump at the camera, a cute smile.

## 2. PEOPLE (stock; new slots go into `stock/` with a README line and a proof board)
| who | base | new |
|---|---|---|
| June, 11 | child, 5.2 heads, freckles | hair `sideBraid`, garment `zigzagJumper` (#d9a032 / #a97722) + jeans + socks |
| Sam, 6 | child, 4.6 heads | hair `tousled`, garment `dinoSuit` (green #5f9a5a / #437341, orange dinosaurs #e08a3c, short tail) |
Sam's suit has a small stuffed TAIL: readable from behind, tiny, in shot 35. **Breath** `breath(person, t, strength)`: a soft hand-cut cloud every 70-90 f from the mouth, in every shot at the open door, in 21 and in the closet.
Moves: `pushDoor`, `kickSnow`, `clapMouth` (hand on another person's mouth, two layers), `selfClap` (11), `hangOnArm` (17), `kneelWrap` (19), `fallBackKick` (20), `warmHand` (21), `reachDark` (28), `closetPress` (29-36).

## 3. THE HALL, one set `bek-hall` (one real plan, 2.4 x 7 m)
Front door at the west end, window right beside it (north), telephone on the south wall, stairs in the middle, coat closet at the east end with a slatted door that looks straight down the hall to the front door, back door handle in the dark
corner beside it. So in 35 June can see out of the open front door from the closet.
| view | shots | what |
|---|---|---|
| `DOOR-SIDE` | 1-4, 6, 15 | the door edge in the middle, warm left, blue right |
| `STAIRS` | 5, 11, 12 | over June to the stairs and Sam |
| `WINDOW` | 7, 10, 13, 14, 24 | six panes, porch and snow behind |
| `PHONE` | 8, 22, 23, 25, 26 | wall telephone; the window visible behind the caller |
| `STEP` | 16-20 | the open door from inside, the doorstep as a clear line |
| `LONG` | 9, 27, 28 | the length of the hall, lamps going out toward us |
| `CLOSET` | 29-36 | coats, stripes, the slats as a frame edge |
Loved things: boots in three sizes, a sled, a height chart scratched in the door post (June and Sam), a drawing taped to the wall, a braided rug, a dish with gloves, Mom's empty coat hook. The height chart is the touching detail.
Snow outside always falls; wallpaper #7d5b4a / #6a4a3e with faded leaves, door #2f5a46 / #21412f, brass #c9973f.

## 4. LIGHT
| mood | shots | |
|---|---|---|
| lamp 0.6 | 1-18, 22-26 | gold inside against blue snow outside, the door edge is the border |
| snow 0.8 | 19, 20 | blue from the porch on June, warm rim from behind |
| calm 0.2 | 21 | the warmest frame |
| dark 1.0 | 27-36 | moon and snow light through the open door; stripes in the closet, faces always on a light stripe |
Mean luminance 28-40 % in the first 8 s; no near-black closet: at least 22 %.

## 5. SHARED pieces first (each proven on a strip before any shot)
1 the two children (22 shots, Opus) · 2 breath (12) · 3 frost ferns (9) · 4 door + chain + bolt + snow in the gap (14) · 5 blanket on a person / in hands / on the ground (9) · 6 closet stripes + slats (8).
Biggest risks: hand in hand in the dark (28, 29, 36: `gripTarget`, two layers), hand on a mouth (7), the blanket round the girl (19), fingers through slats (32, 33).
**Codex note:** the image tool refuses creature hands on a child's face, so the keys only show hand on hand.

## 6. Reuse
Stock child and actions, `hold.mjs`, `embrace.mjs`, `light.mjs`, `talk.mjs`. No bank set fits an American hall; the new one goes into the bank afterwards.

## 7. Corrections after the Codex sheet (painted 21 Dec 22:24 Berlin; the pictures lead for shape, colour and pattern, this list wins where they differ)
- **Sheet:** ignore the ornament borders, moon and plants. Boy = toggle fastenings as painted. Eyes: fill the whole lid shape black, no lighter rim, one glint. Skin as painted (grey-violet) is right against the warm hall.
- **I1 (frame 0):** the door stands open only ONE hand wide, the chain is TIGHT across the gap at face height, all three faces about 30 % bigger than painted; June pushes with both hands. No blanket on June (Sam wears it). Breath
  clearly white, 200 px+.
- **I4:** good as painted; the prints sit on the OUTSIDE of the glass, the lamp is on. June and Sam smaller. No blanket on June here: it is round Sam.
- **I5:** the boy's boot tips are ON the doorstep edge; the girl looks at June; the frost visibly starts where the two hands touch.
- **I9:** staging of `key-I9.try2.png` (closer, the girl half hidden in the coats), but the two outside are the BOY and SAM (as in `key-I9.png`), bigger: Sam at least 260 px tall with his dinosaur tail.
- Hands everywhere = stock mitten hands; the frost hand on the sheet is the reference for its close-ups.
