# The wife who never eats: design (Opus 5.6, 22 Dec 2026, STORY v2): creature, people, places, props, light, build plan

Truth for the creature = `codex/wife-sheet.png` as corrected in section 7. hh = one stock head, k = px per hh, f = frames at 30 fps. Hexes before the mood grade. No blood, no wound, no fangs, no lettering. SIMPLE HANDS everywhere, close-ups too (one shape + thumb).
Look: the Kuntilanak's finish (Jonny 22 Dec: "i like the style of this vide a lot"), its warm lamp room and moving hair; not its hands.

## 1. THE WIFE, one figure, `open` 0..1 (`folklore/cast/two-mouths.mjs`, coded by Opus)
Plum kimono #6b2f52 / #4a1e3a with cream rice-grain dots #f0e2c4, persimmon obi #dc7430 / #a8501c, cream collar, white inner sleeve (the one that wipes). Skin #efcfa8 / #d1a67c. Small mouth #8f2440. She never hurries, never frowns, is never ugly.
| part | states | shots |
|---|---|---|
| **smile** (front face) | 0 polite · 1 a little too wide, eyes a little too open · 2 gone, looks at us | 0: 1-15, 32, 38 · 1: 16-18 · 2: 30-31 |
| **mouth** (crown, 0.8 of the head's width, lips #a92c4c / #6f1a33, small blunt teeth #f3e6cf, tongue #d9647a, dark #2a0f1c) | `shut` (a line in the hair) · `part` · `chew` (on the beat) · `lick` (12 f, the same lick in shots 3, 15, 29) · `sing` (vo L21) · `talk` (L02, L04, L12, L23) · `bite` (29) · `puff` (burp, hair up 0.3 hh for 10 f) | all |
| **hair** | tied low with a white band; `open` 0 -> 1 parts like a curtain in 14 f; 4 working strands | all |

No eyes near the mouth, ever: it tastes and listens (it tilts toward a sound by up to 12 deg).

## 2. A STRAND (`strand(points, t, o)`, the shared piece of about 24 shots; build and prove it first)
Tapered ribbon on `chain()`, 0.5 hh thick at the root, 0.12 at the tip, 3 flowing twist lines, sheen #3a3352, tip lags 8 f. Always moving, T 2.6 s. Verbs: `search` (tip lifts, sways, taps wood) · `grip(target)` (1.5 turns round it; contact by `gripTarget`, drift under 4 px) ·
`creep` / `freeze` (shot 11: moves only while his eyes are down) · `carry` · `slide` (opens the door) · `pour` (19, 30: all four plus 8 thin ones) · `burn(u)` (from the touched tip inward: orange rim #ff9a3c 6 f, grey #8a8590, curls, falls as thread) · `cage` (38) · `rim` (holds the tub, 25-29).
Never a snake head, never a hand, never more than 4 working strands in one picture.

## 3. PEOPLE (stock cast, `fine: true`, `live()`)
| who | base | new |
|---|---|---|
| the husband, 38 | man `fine` head, hair `topknot` with shaved crown, thin stubble, tan skin #d9a877 | hollow cheeks (`gaunt` face slot); garment `noragi`: faded jacket #7f93a8 / #596b80, 3 patches, rope belt, short trousers, bare feet |
| the neighbour, ~70 | `granny-kappogi` head and bun | old village kimono in moss, tied apron (no 1970s look) |

Moves: `beamLie` (on the belly on a beam, one arm round the box; also HER in 38), `pushFish`, `wriggleBack`, `kneelEat` (bowl + chopsticks), `bowBack` (bows and walks backwards), `tubSit` + `reachBranch`, `hang`, `carryTub` (bent forward, on the beat), `sellRow` (33). Running = pose library.
**Frame 0 and the last frame are ONE layout** (`BEAM`) with the two people swapped.

## 4. PLACES
| set | views | shots |
|---|---|---|
| **farmhouse room** (new; smoke-black round beams with straw rope, sunken hearth, pot on a hook, dried fish, rice barrel, tub, long empty board, paper door) | `BEAM` hero (1, 7, 23, 24, 38), `NOSE` close on the beam (2, 5, 6), `TOP` down on her head (3), `POST` (4), `HATCH` smoke hole (8), `HEARTH` two-shot (10-14, 16-18), `NECK` behind her (12, 15), `EMPTY` (22), `COIN` (36, 37) | about 22 |
| **the lane** (new, small: two house fronts wall to wall, straw eaves; his door bare, hers with thick iris) | `DOORS` (9, 19, 34, 35), `INSIDE` her step (20, 21), `ROW` five doors (33) | 7 |
| **mountain path** (new, simple: cedars, moon, branch, the marsh below) | `ROAD` side view, moving (25, 28), `RIM` over his shoulder on the mouth (26, 27), `CLEARING` (29, 30) | 6 |
| **iris marsh** (new, simple; leaves in 3 layers that move) | `IN` low between the leaves (31), `EDGE` (32) | 2 |

Check the bank first: Kuchisake home (paper door), Jorogumo (cedars, moon), Painted Skin props.

## 5. PROPS AND LIGHT
Money box (dark wood, iron corners, slot; 220 px+; the coins have a square hole), tub (1.9 m, bamboo hoops), rice barrel, dried fish on a string, chopping board (as long as a man) + kitchen knife, one bowl + tray, iris: bunch, sprig, single leaf in 3 ages (green #6fae5e, yellow tip, brown #8a6236), armful with violet flowers #7b5bc4.
| mood | shots | |
|---|---|---|
| hearth cosy 0.35 | 1-3, 6, 10-15, 38 | warm gold from below, violet corners. The room looks HAPPY; that is the joke and the horror, like the tune |
| hearth cold 0.7 | 4, 5, 7, 16-18 | the same fire, lower and redder; colour drains out of the walls in 10 f when the music is cut (16) |
| embers 0.9 | 22-24, 36-37 | almost only red floor and blue paper door |
| neighbour 0.1 | 20, 21 | the warmest light of the film |
| moon 0.8 | 25-32 | teal and violet, huge moon, violet iris |
| morning 0.0 | 33, 34 | soft gold, the only daylight |

Mean luminance 28-40 % in the first 8 s.

## 6. MUSIC AND PICTURE TOGETHER (this film's test)
`sound/tune.py` holds the melody as notes. The build makes the full score from it: koto, shamisen, flute, low string and big drum, laid to the final shot times. The pictures follow the beat: chewing (1), knife (10-18), her steps (25-29), coins (26), selling (33) land ON the beat
(`beat(t)` from the score file, +-2 f). The wrong notes are exact and never left to a generated track.

## 7. Corrections to the Codex art
(checked 22 Dec 09:40 Berlin; `look-board.jpg` = the four keys side by side)
**`wife-sheet.png` is the truth for her**: kimono with the leaf-and-grain hem, hair ribbons, the mouth on the crown in its three states, the three front faces, the fish grip, the burned tip. All as painted. The keys are the target for light, room and size of the figures.
- **I1 = frame 0.** The drop hangs from his NOSE, not from the chin (it reads as drool); the rice ball sits to the side of the mouth so the drop's way down is free; the mouth 15 % bigger; crop about 10 % tighter.
- **I2 = the dinner.** His money box is NOT here, it lies on the beam above (small, visible); the strand at his foot comes out from behind HER along the floor, never out of the pot; the board is long and empty (as long as he is), the knife stands over it; the mouth only half open here.
- **I4 = the tub.** The path climbs; the iris marsh lies far below on the left; the village is behind them. Otherwise as painted, this is the strongest key.
- **I6 = the last frame.** No iris at his door (it is bare, only the brown leaf on the floor); no money box (she bit it open in shot 29), only a heap of coins; the pot hangs on its hook from the ceiling; the red mouth over her head bigger, and it moves (licks) as the last thing we see.
- His topknot: the small folded bun of I2, I4 and I6 in every shot, not the fan of I1. Patterned border and woven bamboo wall are leftovers of the style picture: here plain straw mats, earth-plaster wall, smoke-black beams.
- Hands: one shape + thumb everywhere; the keys show 3-4 fingers.

## 8. SHARED pieces first
1 `strand` · 2 the mouth · 3 the `BEAM` layout with both bodies · 4 the wife's three smiles · 5 `beat(t)` + score. 1, 2, 4 by Opus (the creature), 3 with grey boxes first. Biggest risks: strands gripping things (contact), a mouth that is funny instead of frightening (keep the chewing heavy and wet), the tub walk (three moving things).
