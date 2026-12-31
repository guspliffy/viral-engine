# Teke Teke, "Take hers.": design (Opus, 22 Dec 2026, STORY v3): creature, people, sheet, places, props, light, build plan

hh = one stock head, f = frames at 30 fps. Hexes before the mood grade. No wound, no blood, no lettering. SIMPLE HANDS everywhere, close-ups too (one shape + thumb). Look: the Kuntilanak's finish.

## 1. THE BLUE SHEET: a stiff plastic sheet she ENDS in, never a skirt (the most important piece)
Codex failed on exactly this (key I3), so this text is the truth, not a picture. It must read in half a second as: *there is nobody below the belt.*
- **Material:** old builder's tarpaulin. Blue #2f73b8, tone #1d4b80, sharp light creases #6fb0e0 in a GRID (it was folded square for years), a double hem and metal eyelets #b9c4cf every 0.5 hh, one short end of rope in a corner. Straight edges, square corners. It bends in flat planes with hard folds, never in soft gathers.
- **What makes a skirt, and is forbidden:** gathers at the belt · a cone or bell that gets wider downward · hips or knees under it · a round or level hem · two sides that fall alike.
- **At the belt:** the coat ends in one straight line just under the belt (no coat skirt below it). The sheet comes out from UNDER the belt as one flat fold, 0.8 of the belt's width.
- **`hang`** (shots 11, 12, 22, 31): one flat narrow strip, never wider than the belt, thin as paper from the side. It hangs crooked and free: its torn end stops 0.4 hh above the floor, so we see BARE FLOOR under it (a corner lying on the floor read as a foot, 22 Dec). Chair legs and floor boards are visible on both sides, and their shadows show through the plastic. It swings as one stiff piece 4 f after her.
- **`flat`** (1, 3, 6, 31, 32): lies on the ground behind her at 0.02 hh thickness, corners turned up, snow or a tangerine lying ON it, where legs would be.
- **`slide`** (12, 19, 28): a flat edge that creeps, corner first, 6 px a frame at most, then stops.
- **`drag`** (9, 15, 31): pulled over an edge, it breaks in one hard fold there.
- Proof before any shot uses it: the four states as black shapes. If the black shape of `hang` could be a dress, it fails.

## 2. THE CRAWLING HALF BODY, one rig, two people (coded by Opus)
Trunk to the belt on `chain()`, both elbows as the feet, forearms flat, head free, sheet from section 1.
| verb | what | shots |
|---|---|---|
| `prop` | rests on both elbows, head tilts, one elbow taps: teke | 1, 3, 6, 10, 22, 23, 29 |
| `crawl(speed)` | elbow plants, holds still on its dot, the body swings past it, the other plants. No slide. Every plant = one sound | 7, 15, 28, 31 |
| `grip(target)` | hand closes round an ankle; opens one finger lobe after the other | 1, 6, 25, 28, 32 |
| `climb` | over the table: elbow, chest, belt, sheet | 31 |
| `lean` | elbows on a sill or table, straight back, looks like a girl standing there | 10-14, 22-30 |

- **TEKE TEKE, VERSION 2** (Jonny 22 Dec 19:04 Berlin: "more scary and detailed. the monsters should look really dangerous and close to even disturbing"; the pretty pale woman of `codex/teke-sheet.png` is REJECTED). Truth = `codex/monster-sheet-v2.png`. The biggest detail budget of the film.
  - Something that froze to death and learned to hunt on its elbows. She never lies down: she STANDS on them.
  - Trunk too long and starved, back arched, spine and ribs pushing through the frozen coat; arms far too long, shoulders above her head like a spider's legs; bare elbows worn to hard pale points in ice (that is the sound).
  - Head below the shoulders on a neck too long; it can turn 90 degrees and more. Skin #8fa3b5 / #56687e / hollows #2a3346, white frost cracks. Lidless round eyes: one pinpoint pupil with an ice-blue glow, one frozen milky white. Never blinks.
  - **The smile froze and never moves**, ear to ear, long narrow teeth, icicles. She speaks through it without moving it: the polite voice comes out of a still mouth. Once only the jaw drops to her collar (shot 25, the hand closes on the frost).
  - Hands: simple palm + three lobes, frostbite black, one long hooked claw each. Coat torn and stiff, hair in frozen spikes.
  - **She collects:** on a rope through the sheet's eyelets hang the empty shoes of everybody she caught. Hana's brown boot is on it from shot 19 on (planted by the boot in the snow, shot 9).
  - Light: ice-blue rim, half the face black, lit from below. No blood, no wound, no gore.
- **HANA turns into her, in steps.** She stays KIND in every shot; her body is what is wrong.
  1. shots 10-14: almost living (#ecd0b8, a little pale). Wrong only for us: she doesn't blink, and holds the smile a second too long.
  2. shots 21-24: grey blue, frost on lashes and plaits, black fingertips, eyes a little too big and round, elbows through the sleeves.
  3. shots 29-32: shoulders rise above her head when she climbs, the head tilts too far, the smile a little too wide. In 32 the smile goes and she is only sad.

## 3. PEOPLE (stock, `fine: true`, `live()`)
| who | base | new |
|---|---|---|
| Mika, 16 | stock girl body, short black bob with a straight fringe, round face | navy winter school coat #26345c / #18213f to the knee, thick tights, brown boots; indoors thick white socks |
| Hana, 16 | the same body, two low plaits, spot under her left eye | the same coat; legs only in shots 1-7 |
| Grandma | stock elder | dark padded jacket, apron |

**The scarf** (#c8323a / #8a1f2c, knitted ribs): one shared piece with states `two` (round both necks), `loop` (held out empty), `one` (Hana alone), `across` (over the table). Always slack, never tight on a neck.
**The frost hand** (white, 4 lobes + thumb): always the same ankle, the same spot, from 10 s to the end. It lies ON the sock, never on the floor.

## 4. PLACES
| set | views | shots |
|---|---|---|
| **snowy platform** (new, small: shelter, one lamp, iron steps, rails) | `LOW` hero (1, 6), faces (2-5), `STEPS` (7), `TRAIN` (8), `EMPTY` (9) | 9 |
| **classroom window** (new) | `OUT` (10, 13, 14), `CUT` wall in section (11, 12), `RUN` along the outside (15) | 6 |
| **home** (check `kuchisake-home` first: paper door, mats, entrance step, lamp) | `HALL` with a new milky glass door (16-19), `ROOM` with the low quilt table (20, 22-24, 27-31), `SHADOW` paper door (26), `UNDER` the table (21, 25), `WALL` last frame (32) | 17 |

**Frame 0 and the last frame are ONE layout:** two faces in the upper half, one scarf, a hand round an ankle in the lower third.

## 5. LIGHT
Platform: deep indigo, one gold lamp, snow in the air. School: bright cold morning outside, dim empty room inside (the only daylight, and the worst picture). Hall: blue-violet, only the glass door glows. Room: warm gold. Under the table: deep orange-red. Last frame: warm gold, and the blue sheet the only cold colour.

## 6. SHARED pieces first
1 the blue sheet (four states) · 2 the half body with crawl, prop, lean · 3 the scarf · 4 grip + frost hand · 5 the frame 0 / last frame layout. 1, 2, 4 by Opus. Biggest risks: the sheet reads as a skirt; elbows that slide; the hug (11) where the wall, two pairs of arms and the empty space must all read at once.

## 7. Corrections to the Codex art
(checked 22 Dec 19:30 Berlin; `look-board-v2.jpg` = the new monster; `look-board.jpg` = version 1, its ghost is rejected. No repaint: Codex week at 94 %)
**`codex/teke-sheet.png` is the truth for the two living girls and the scarf ONLY.** Its ghost is rejected (section 2, version 2). NOT its bottom right (Hana at the window): that sheet hangs like a skirt, use section 1.
- **`monster-sheet-v2.png` = the truth for Teke Teke**: face, two different eyes, frozen grin, dropped jaw, hair, claws, coat, sheet with rope and shoes. Correct in the build: she stands on her ELBOWS (small side view and frame 0 are right, the large figure stands on its hands); frozen grey skin lies tight over the ribs, no open bones; the coat ends at the belt, no torn cloth below it.
- **Hana on that sheet = step 3** (shots 29-32). Claws only from there on; before that black fingertips (step 2).
- **I1 = frame 0: `key-I1-v2.png` gives the monster's pose, elbow and grip, NOT the staging.** In the build: she is bigger than the girls and fills the lower half, in front of them, back arched, shoulders above her head; her neck is twisted so that grin and eyes turn up at Mika and we still see the whole face. The girls are terrified, not surprised, faces in the upper third. The night is black blue and cold, the lamp lights only the two faces; no orange wall, no moon. Both of Mika's boots stand on the ground (a missing leg is a false clue here). The claws close round her ankle above the boot; the second hand belongs to a visible second arm and hangs open, a hand's width from Hana's leg. The sheet lies behind the monster, the row of shoes runs away into the dark.
- **The ankle:** her hand closes ABOVE the boot, on the tights, and that is where the frost stays; indoors the sock is pushed down so we see it. (STORY shot 6 says "sock": on the platform it is the tights.)
- **I5 = under the table.** Light, quilt, sizes as painted. The frost is a clear HAND, not a branch. The figure behind Hana is the version 2 monster: first only her two different eyes in the dark, then the grin. Mika's feet are in front, Hana looks at them, not at us.
- **I8 = the last frame.** Faces, tears, scarf as painted. Mika wears socks, no boots. The frost hand is on her ankle, nothing on the floor. Hana's sheet lies flat with a tangerine on it, no bulge at the belt. Same size and place of the two faces as in frame 0.
- **I3 (the hug) is rejected**, `codex/rejected/`: right for the place, the light and Mika on her toes; wrong for the sheet, the wink, the scarf (only Hana wears it) and the lamp.
- **Hana's skin:** Codex paints her ghost-white at once; then nobody believes that Mika notices nothing. The steps are in section 2.
- Carved posts, woven bamboo wall and the oil lamp are leftovers of the style picture. About 1990: a plain wooden station, plaster walls, an electric ceiling lamp.
- Hands: one shape + thumb; the pictures show 3-4 fingers.
- **The head-on crawl** (`codex/crawl-head-on-google.jpg`, painted by Google's tool from the same prompt; Jonny wrote "looks good" under it 22 Dec 19:29 Berlin, without saying which of the two he meant): use this pose, straight at us with the claw huge in front, in shot 3 (she turns from the girls to us) and as Hana's climb in shot 31. Frame 0 keeps the grip on the ankle.
- The hug painted by Google (`/mnt/project-files/key-I3-google.jpg`) shows the skirt fault again, but is a good reference for the wall in section and the plain 1990 classroom.
