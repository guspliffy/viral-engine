# The Wendigo: design (Opus 5.6, 22 Dec 2026, STORY v2): creature, people, set, light, music, build plan

Truth for Dad in all sizes = `codex/dad-sheet.png` as corrected in section 8. hh = one stock head. Hexes before the mood grade. No blood, wound, claw, fang, antler, fur. No lettering.
SIMPLE HANDS everywhere, also on the giant and in every close-up: one shape, clear thumb, 3-4 short lobes, no lines, no nails. Everything seeded.

## 1. DAD (`folklore/cast/wendigo.mjs`, coded by Opus): one father, four sizes, ONE face
The horror is that he never stops being kind. Same smile in every size; never a snarl, a lunge or glowing eyes. What changes is a number `g` (0 = Dad, 1 = night 1, 2 = night 2, 3 = night 3):
| g | height | skin | eyes | shirt | shots |
|---|---|---|---|---|---|
| 0 | 6.4 hh, stock man | #b98260 / #935f43 | warm brown | red plaid #b8402f, bars #2a1f2b, blue patch #3f6fa8 on the LEFT elbow | 28-31 |
| 1 | 1.5 x, kneeling, back on the beams | #a08f86, hollow cheeks | brown, thin ice ring | wrists 1 hh out of the sleeves | 1-7 |
| 2 | 2 x, on his elbows | #8f9aa6 / #66717f | ice ring, brown centre | split at the shoulders, frost #dbe8f0 in hair and brows | 10-15 |
| 3 | taller than the pines | the same, ribs as slats | ice, one warm brown dot | rags, the blue patch still there, snow on the shoulders | 21-27 |
- The blue patch is how we know him: visible on the arm that comes through the door (22) and on the giant (24).
- `smile(k)`: the one mouth he has; `smileDies` (30) is the biggest acting beat of the film: brows first, then the eyes go down to the old mark, then the mouth.
- Movement: slow, careful, always afraid to hurt them; `chain()` for the bent back along the beams; body leads, long arms arrive 6-10 f later.
- `fingerRing(target, r)`: thumb and one long lobe close to a ring. Solved once, used in 5, 14, 22, 23 with a smaller gap each time.
- Shrinking (27) is hidden: the snow avalanche covers him; no morph.

## 2. PEOPLE (stock, `fine: true`; new slots go into `stock/`)
| who | base | new |
|---|---|---|
| Josie, 10 | child | hair: two short black braids (`plait` family), mustard sweater #d9a53a / #a9782a with darned elbows, dark green skirt #2f4d45; `sleeve` 0 / 0.4 / 0.8 / 1 (shots 1-13 / 14-20 / 23-28 / 29-32) |
| her brother, 8 | child | messy black hair, grey-blue shirt too big #6d86a3 / #4c617c, braces, thick socks |
Ojibwe family around 1930, ordinary clothes; skin #b98260. Dignified, nobody a type. The community reader checks the clothes and the house too.
Moves: spoon to mouth, hold a sleeve, listen, lie under a blanket (pose library), lift a lid, pour, be lifted (one held pose), hug (`pair hugChild`), stand at the frame.

## 3. SET `wendigo-cabin` (new; grey box beside key I1 first)
One room, very low: log walls with moss chinking, three dark ceiling beams, plank floor. One true plan: door + **height-mark frame** (east), window to the lake (north), iron stove with pot (west), table in the middle, one bed (south-west).
Views: `TABLE` (1, 2, 3, 10-13, 32), `FRAME` (4, 29-31), `WINDOW` (6, 8, 9, 21), `DOOR` (7, 16, 22, 23), `BED` (15), `STOVE` (17-20). Outside: `LAKE` from the window (8, 9, 29) and `GIANT` (24-28).
Story props: enamel cups, snowshoes, a trap on a nail, coats on pegs, a quilt, empty shelf, lard tin, the fourth and oldest mark at the door with a small flower (Mama).
Counters that must be right in EVERY shot: candles 5 long / 5 short / 5 stumps / 0; lights over the lake 2 (6-8), 1 (9-18), 0 (from the second candle in 19); marks at the frame; Josie's sleeves; the pot (steaming / licked clean / smoking / lid on / empty).

## 4. LIGHT
| mood | shots | |
|---|---|---|
| candle gold in blue dark | 1-7, 10-15 | warm faces, his skin always the coldest thing in the room |
| lake night | 8, 9 | moon teal, one or two warm dots |
| candles dying | 16-19 | each candle takes one fifth of the gold away |
| stove red | 20-23 | one red gap; the eye in the window is the palest thing |
| moon + pot | 24-27 | silver blue; the steam is the only gold and falls on his face |
| morning | 28-32 | clear rose and pale gold, long soft shadows; blue again only in the last close-up |
Mean luminance 28-40 % in the first 8 s; near-black at most 30 %, also in shot 20.

## 5. MUSIC AND SOUND (a main part of this film; cue per shot in STORY.md)
Make these as separate pieces, in D minor, recorded-sounding, no synth, no hum, no drum: `note-1` (solo cello, 1.5 s, bow in, bow out), `note-2` (three cellos, 2 s), `note-3` (all low strings + tuba, 3 s, once), `tune-hum` (cello, 4 notes, close and soft), `tune-false` (4 notes, warm strings, then one wrong),
`walk` (low strings moving in quarters, 9 s), `five` (five falling notes), `climb` (strings, 5 s, ends hard), `tune-whole` (cello + violins, 10 s, warm), `tune-thin` (cello alone, stops one note early).
The stomach growl (real recording) sits exactly under `note-1` each time. Silence means the wind stops too: shots 9, 20, 21 before the blink, 31. The double bass under the giant's words is played, his voice is not pitched down.
Real sounds: beams creaking, knife in wood, snow steps, one bean against the bowl, candle wax in hot fat, lake ice cracking. None of the old PotatoBrawl sounds.

## 6. SHARED pieces first (each on a strip before any shot)
1 Dad's head at every g, all yaws · 2 the bent back under the beams · 3 `fingerRing` · 4 the long arm through the door · 5 rings in the bowl · 6 marks + candles + lights as one counter table · 7 steam. 1-4 by Opus, 5-7 and stock slots by builders.
Way of working: the Kuntilanak one (the designers code the movement themselves, no wave of slice builders), composers only after the design fix batch (the Lusca lesson).

## 7. Biggest risks
His size inside the room (grey-box it first), long arms (elbows must bend the right way), the ring of fingers in close-up, the pour (74-78 s), dark shots 20-23 on a phone.

## 8. Corrections to the Codex art (looked at 22 Dec 2026)
Truth: `dad-sheet.png` (faces, shirt, skin, giant), `key-I1.png` (frame 0, light), `key-I3.png` (the strongest mood), `key-I6.png` (scale), `key-I7.try2.png` (morning light, sleeves). `key-I7.png` is not used.
1. **Cloth and wood:** Codex painted fringed runners, patterned blankets and curtains and a carved bowl that only imitate Native patterns. All of it OUT: plain wool blankets, a plain checked cloth, a plain bowl, plain curtains. Pattern lives in plaid, knitting, patches and wood grain.
2. I1: his face comes down to a hand's width above the girl's bowl, close to her face; his back presses hard on the beams; no snow on him indoors (frost only, he has been inside for hours); 5 candles, not 6.
3. The marks are neat short single cuts, one column per person, never tally marks or scratches all over the frame. In 30 there is NOTHING above yesterday's pale cut on her column; the new knife height is a clear hand (90 px+) above it.
4. The blue patch is on his LEFT elbow in every picture. 5. The ice ring in his eyes is missing everywhere: add it (section 1). 6. Sizes: night 1 = 1.5 x, night 2 = 2 x; the sheet shows them too small.
7. I3: no oil lamp (candles are ALL the light they have); the lake is ice; his cheek nearly on the floor; one clear light.
8. I6: held between thumb and finger, not standing in the palm; the pot is wrapped in the blanket; no warm light from the cabin door (their light is gone). His suit of clothes keeps the braces.
9. In the morning the skin is warm brown again, a wick between his fingers in 28; no candle, no lamp anywhere.
