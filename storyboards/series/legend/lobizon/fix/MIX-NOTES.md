# Count the brothers: the sound mix (`lobizon-mix.py` -> `out/lb/mix.wav`, 24 Dec 2026)

48 kHz stereo, 110.767 s (= timing.json `end`). **-14.0 LUFS, true peak -1.9 dBTP.** Worst line: L24, 6.7 dB over the rest. The same file comes out every time.
Rebuild: `python3 storyboards/series/legend/lobizon/lobizon-mix.py` (numpy + ffmpeg, 30 s). It also writes `out/lb/mix-cues.json`; `--stems` writes the buses.
**When timing.json changes, rebuild the music first**: `sound/score.py` (its times come from timing.json too), then the mix.

## The idea, as built
- **The count** = seven notes in A minor on a nylon guitar, one a bed: A3 C4 E4 / D4 C4 B3 / A2.
  - 4a: six notes. 4b: the seventh is a damped string and a finger on the guitar's wood.
  - 19: six notes on his laugh, cut off at `stop`, where the seventh belongs.
  - 22c: the same six on low strings while she counts; the seventh is the blow of 23.
  - 28: all seven. The last is B flat instead of A, half a step wrong, over one joint. The same B flat sounds under the red earth in 10b.
  - 11: one single A3 at the cross.
- **Joints** = real bone cracks + real knuckles, one recipe, six sizes in 23 (loudest of each -18 to -26 dB, with -26 to -36 dB just before it). Small ones in 21. Used for the wolf only, always dry.
- **KLACK** = one antique iron lock, two turns. The same two waves at the same level in 3, 13 and 25b. In 13 the second lies under a line and is ducked a little.
- **The cry** = one real boy's cry whose pitch breaks at .56 s and becomes a throat growl. The orchestra is silent for it.
- **The howl** = one real coyote howl, lowered, with a little lion: full once (23), far away (6), behind the door and cut off by the light (29).

## Music (`sound/score.py` -> `tune.ogg`, `folk.ogg`, `orch.ogg`)
Everything is a recorded instrument; no synth, no standing drone.
- 1-4, 8-15, 18-19, 30: nylon guitar and small accordion, few notes. Frame drum as a heartbeat from 12, faster towards 16.
- 5-6 and 16: low strings and drum only (dogs, the hill, ears).
- 20-25: the full orchestra. Low brass climbs with the back, strings pile up note by note with the hand, one more thin note stays after each joint, the blow falls on the howl, near-hymn on her smile, then everything rises and breaks off dead at `doorShut`.

## Silences (only the breath of room stays)
| where | level | note |
|---|---|---|
| 2, after "Lock it twice" | -62 dB | |
| 7, before L04 | -66 dB | |
| 20, at `stop` | -70 dB | before L19 |
| 25b, after klack4 | -31 dB, **about .2 s** | shorter than the .3 s asked: the lock rings to about 83.95 and the first fist is timed at 84.217 |
| 29, after `lightOut` | -58 dB | about 1.4 s |
| 31, after L26 | -48 dB | only a palm on the wood and one soft breath by Nico. The birds stop before L26 |

## Cues with no sound of their own
- `takeKey` 3.24: falls in "Lock it twice", and silence follows it.
- `pluck4[6]` 7.953: the hole where the seventh note belongs.
- `heads` 12.883 and `stop` 62.617: everything stops there; that is the sound.
- `moonOn` 53.583: one high string enters .1 s later.
- `back` 66.133: carried by the brass steps, the bed iron and the growl around it.
- `smile` 80.567: the cello hymn, no effect.
- `black` 110.36: hard cut.

## Voice over the rest
K = all frequencies, weighted roughly like the ear; 1-4 = 1-4 kHz, where words are understood; trim = how far the rest was pulled down for this line on top of the normal ducking. All in dB. A line with a pause is measured piece by piece, so it has several rows.
L06 (weak take) has more air on its consonants and almost nothing under it. L23 goes through a wooden door, L26 through a thinner one, close.

| line | voice | K | 1-4 | trim |
|---|---|---|---|---|
| L01 | N | 20.7 | 21.2 | 0.0 |
| L02 | C | 46.8 | 55.6 | 0.0 |
| L03 | N | 6.8 | 11.3 | -0.5 |
| L04 | N | 18.2 | 14.9 | 0.0 |
| L05 | N | 44.8 | 57.2 | 0.0 |
| L06 | C | 48.3 | 59.6 | 0.0 |
| L07 | N | 16.1 | 9.5 | 0.0 |
| L08 | M | 19.9 | 25.8 | 0.0 |
| L08 | M | 21.9 | 28.8 | 0.0 |
| L09 | T | 16.7 | 14.5 | 0.0 |
| L10 | C | 21.1 | 26.1 | 0.0 |
| L10 | C | 23.4 | 33.3 | 0.0 |
| L11 | M | 30.2 | 31.4 | 0.0 |
| L12 | N | 19.3 | 19.0 | 0.0 |
| L13 | B | 15.7 | 12.8 | 0.0 |
| L13 | B | 26.6 | 26.7 | 0.0 |
| L14 | C | 23.4 | 28.7 | 0.0 |
| L15 | B | 21.9 | 30.5 | 0.0 |
| L15 | B | 14.9 | 23.8 | 0.0 |
| L16 | N | 14.2 | 18.6 | 0.0 |
| L16 | N | 15.5 | 21.4 | 0.0 |
| L16 | N | 16.3 | 19.8 | 0.0 |
| L17 | B | 11.5 | 10.2 | 0.0 |
| L17 | B | 18.2 | 23.7 | 0.0 |
| L18 | C | 20.0 | 25.3 | 0.0 |
| L19 | N | 52.4 | 59.1 | 0.0 |
| L19 | N | 8.0 | 15.3 | -2.1 |
| L20 | N | 13.8 | 11.4 | 0.0 |
| L21 | M | 27.6 | 30.6 | 0.0 |
| L22 | C | 12.5 | 18.7 | 0.0 |
| L22 | C | 7.2 | 8.5 | 0.0 |
| L23 | M | 30.7 | 27.4 | 0.0 |
| L23 | M | 47.6 | 55.3 | 0.0 |
| L24 | C | 7.1 | 6.6 | -0.2 |
| L24 | C | 6.7 | 10.8 | 0.0 |
| L24 | C | 25.7 | 20.1 | 0.0 |
| L25 | N | 13.1 | 12.3 | 0.0 |
| L25 | N | 15.1 | 14.5 | 0.0 |
| L26 | T | 49.1 | 58.7 | 0.0 |

## Checked by machine (nobody has listened yet)
- faster-whisper on the finished mix reads all 26 lines correctly, L23 and L26 behind the door included. One slip: L22 "the seventh" is read as "a seventh".
- earshot (CLAP), each sound against 2 or more other descriptions. **Recognised**: the cry 1.00 (boy, then growl), full howl .89, far howl .65, dogs .87, laugh .99, donkey .95, both doors .99, breath at her ear .99, flock 1.00, orchestra in 21, 23 and 25 .99-1.00.
- **Not recognised, so a guess until Jonny listens**:
  - klack: .30 iron lock, .53 "a door slam".
  - joints in 23: .48 "wood snapping", .26 "clapping", .12 "a gun"; "bones cracking" was not in the top three. Joints in 21: .72 "wood snapping", .28 "bones cracking".
  - last howl behind the door: .71 "a cow mooing", .28 wolf.
  - spoons .80 and fists .72: "hammering". Running in 24: "a drum", "a horse galloping".
  - ribbon and torn cuff: "a zipper". Bleats before `heads`: "a car horn", "a duck".
  - the folk music in 18: .81 guitar and accordion, .19 "video game music". The count in 28: .65 "a harp", .28 guitar.
- Real or synthetic: orchestra in 21 "real" (.98); 23, 25, the folk music and the count "uncertain" (.51-.68), although all of them are recorded instruments.

## Sources and licences
- `lb/...`, `joint-N` and the klack = `sound/*.ogg`, all CC0 from freesound; recordist and link per file in `sound/SOURCES.md`, cut by `sound/cut-sfx.py`.
- Music: guitar and accordion CC0 from freesound (numbers in the head of `sound/score.py`); strings, brass, timpani and big drum VSCO 2 CE (CC0); frame drum VCSL (CC0).
- `selkie/...` = `assets/sfx/selkie/` (its SOURCES.md). Everything else is from the horror shelf; the real recordings are listed in `assets/sfx/real/manifest.json`.
- Generated sounds still in the mix, all small and marked [AI] below: bb-breath, bb-cloth, golem-attic-thud, s2-sheet, s2-string, vl-sheet-slide. No sound from the shelf's banned list (the script stops on one).

## Sound list
Time in s. A shot with no line has only beds and music. Level: before ducking, 0 dB = about as loud as a spoken line; beds: average level. "size" = how big the joint is, 1 = the biggest.

**1** (0.00-2.50)
- 0.00 | wind-grass-01 (to 2.5) | -21 dB | wind in dry grass
- 0.00 | crickets-one-01 (to 2.5) | -35 dB | one cricket
- 0.00 | wind-chimney-02, dull | -61 dB | a breath of room under everything, also under the silences
- 0.40 | bb-cloth-02 [AI] | -18 dB | his blanket; he pushes the key closer
- 0.60 | selkie/straw-2 | -20 dB | up on his toes
- 0.90 | lb/lantern | -26 dB | the big key, iron

**2** (2.50-4.23)
- 4.23 | wind-grass-01 (to 6.5) | -26 dB

**3** (4.23-6.43)
- 4.33 | door-creak-real-04 | -14 dB | the barn door comes round
- 4.45 | door-slam-real-01 | -4 dB | wood
- 4.45 | selkie/planks-1 | -10 dB | its planks
- 4.85 | lb/klack-1 + lock-turn-02 | -1 dB | KLACK, shot 3: the same waves every time
- 5.33 | lb/klack-2 + lock-turn-02 | -1 dB | KLACK, shot 3: the same waves every time
- 5.57 | taps-wood-01 | -17 dB | the donkey's hoof
- 5.70, 5.83, 6.09 | selkie/tap-1 | -21 dB | small fingers under the door
- 5.77, 6.02 | selkie/tap-2 | -21 dB | small fingers under the door
- 6.38 | breath-slow-01 (to 10.7) | -30 dB | boys asleep
- 6.38 | breath-slow-02 (to 10.7) | -33 dB | boys asleep

**4a** (6.43-8.13)
- 6.55 | tune: nylon guitar | -2 dB | A3
- 6.79, 7.49 | tune: nylon guitar | -2 dB | C4
- 7.02 | tune: nylon guitar | -2 dB | E4
- 7.25 | tune: nylon guitar | -2 dB | D4
- 7.72 | tune: nylon guitar | -2 dB | B3

**4b** (8.13-10.67)
- 8.23 | selkie/tap-2 | -12 dB | THE MISSING PLUCK: a finger on the guitar's wood

**5** (10.67-12.33)
- 10.67 | wind-grass-01 (to 12.9) | -26 dB
- 10.67 | crickets-01 (to 12.9) | -31 dB | crickets, stop with the sheep
- 10.72, 10.95, 11.19, 12.05 | dog-bark-close-02 | -6 dB | they bark at the HOUSE
- 10.77 | dog-tug-01 | -12 dB | growl, pull
- 10.82 | lb/rope-1 | -12 dB | ropes creak, taut
- 11.08, 11.35, 12.17 | dog-bark-close-01 | -6 dB | they bark at the HOUSE
- 11.24 | lb/rope-2 | -12 dB | ropes creak, taut
- 11.52, 11.87 | dog-bark-close-02 | -5 dB | they bark at the HOUSE
- 11.70 | dog-bark-close-01 | -5 dB | they bark at the HOUSE
- 11.74 | lb/rope-3 | -12 dB | ropes creak, taut
- 12.08 | lb/sheep-calm-01 (to 12.9) | -14 dB | bells and grazing: ALL stop at one moment

**6** (12.33-14.87)
- 12.36 | sheep-03 | -12 dB | one bleats and stops in the middle
- 13.08 | howl-01 | -8 dB | THE FAR HOWL: real wolves, a fifth lower

**7a** (14.87-17.67)
- 15.32 | lb/lock-tug | -10 dB | he tugs: it holds
- 15.74 | lb/lock-tug | -15 dB | again
- 16.42 | flies-03 | -21 dB | ONE fly; it stops at 'dead'

**7b** (17.67-19.77)
- 19.26 | flies-03 | -28 dB | the fly

**8** (19.77-22.33)
- 19.87 | selkie/straw-1 | -26 dB | straw falls off him
- 22.33 | hens-01 (to 29.9) | -35 dB | morning farm

**9a** (22.33-24.03)
- 22.37, 23.58, 23.83 | lb/spoon-1 | -23 dB | wooden spoons
- 22.37, 22.85, 23.30, 23.66, 23.99 | lb/clay-1 | -15 dB | six clay bowls: all spoons stop at once
- 22.50, 22.94, 23.38, 23.78 | lb/clay-1 | -20 dB | six clay bowls: all spoons stop at once
- 22.53, 22.88, 23.93 | lb/spoon-4 | -23 dB | wooden spoons
- 22.60, 22.92, 23.28 | lb/spoon-2 | -23 dB | wooden spoons
- 22.62, 23.07, 23.51, 23.85 | lb/clay-1 | -17 dB | six clay bowls: all spoons stop at once
- 22.69, 23.07, 23.38, 23.66 | lb/spoon-5 | -23 dB | wooden spoons
- 22.69, 23.16, 23.60, 23.93 | lb/clay-1 | -22 dB | six clay bowls: all spoons stop at once
- 23.19, 23.54, 23.81, 24.02 | lb/spoon-3 | -23 dB | wooden spoons

**9b** (24.03-26.43)
- 24.97 | selkie/tub-scrape | -15 dB | he pushes his bowl away
- 25.37 | lb/clay-1 | -20 dB | it stands

**10a** (26.43-29.93)
- 26.53 | hand-pat-02 | -22 dB | her hand on his forehead
- 28.18 | breath-scared-02 | -20 dB | he shivers

**10b** (29.93-31.37)
- 30.25 | vl-sheet-slide-01 [AI] | -15 dB | the blanket slides off by itself
- 30.70 | selkie/salt-2 | -21 dB | dry earth falls on the sheet

**10c** (31.37-33.40)
- 32.07 | s2-string-03 [AI] | -12 dB | the ribbon, pulled tight
- 32.75 | s2-sheet-02 [AI] | -23 dB | she strokes his hand

**11a** (33.40-35.87)
- 33.40 | wind-grass-01 (to 38.0) | -25 dB | wind at the cross
- 33.40 | wind-leaves-01 (to 38.0) | -30 dB
- 33.88 | selkie/straw-2 | -22 dB | the flower

**11b** (35.87-37.93)
- 35.89 | bb-cloth-02 [AI] | -24 dB | she turns away
- 37.93 | crickets-02 (to 43.2) | -30 dB | dusk

**12a** (37.93-40.87)
- 37.95 | steps-gravel-01 | -16 dB | five men
- 38.03 | steps-gravel-02 | -19 dB | five men
- 38.18 | lb/lantern-2 | -20 dB | lanterns swing
- 39.16 | lb/lantern | -22 dB | lanterns swing
- 40.13 | lb/lantern-2 | -24 dB | lanterns swing

**12b** (40.87-42.57)
- 41.17 | selkie/bed-creak | -18 dB | she sits down on the bed's edge

**13a** (42.57-44.43)
- 42.62 | door-heavy-01 | -14 dB | the barn door, from inside
- 43.17 | crickets-02 (to 55.1) | -39 dB | crickets outside the barn
- 43.32 | selkie/straw-1 | -21 dB | Nico gets up from the straw
- 43.69 | door-slam-real-01 | -9 dB | shut
- 44.14 | lb/klack-1 + lock-turn-02 | -1 dB | KLACK, shot 13: the same waves every time
- 44.40 | lb/klack-2 + lock-turn-02 | -1 dB | KLACK, shot 13: the same waves every time

**13b** (44.43-45.73)
- 45.42 | hand-pat-01 | -17 dB | he pats the key flat on his chest
- 45.73 | lb/donkey-chew | -22 dB | the donkey chews

**14a** (45.73-48.70)

**14b** (48.70-50.93)
- 48.70 | lb/donkey-chew | -26 dB | chews
- 49.35 | hand-pat-03 | -18 dB | a small hand in a big one
- 50.23 | s2-sheet-01 [AI] | -23 dB | it closes
- 50.88 | church-toll-02 | -12 dB | a church, far: one stroke for each picture

**15a** (50.93-52.13)
- 51.65 | match-candle-01 | -24 dB | the flame jumps
- 52.08 | church-toll-02 | -12 dB | a church, far: one stroke for each picture

**15b** (52.13-53.23)
- 52.43 | s2-sheet-03 [AI] | -24 dB | his hand trembles in hers
- 53.18 | church-toll-02 | -11 dB | a church, far: one stroke for each picture

**15c** (53.23-54.83)

**16** (54.83-56.77)
- 55.08 | selkie/straw-1 | -21 dB | something moves in the straw
- 55.88, 56.08 | selkie/hammer-1 | -18 dB | one ear, the other: dull wood, NOT a joint
- 56.28 | bb-cloth-02 [AI] | -14 dB | Bruno's hand is gone
- 56.32 | selkie/straw-2 | -17 dB | he pulls back

**17** (56.77-58.07)
- 56.77 | crickets-01 (to 62.6) | -40 dB
- 56.79 | snore-man-01 | -18 dB | Nico snores, small
- 57.07 | lb/donkey-snort | -4 dB | PHEW
- 57.14 | horse-snort-01 | -12 dB | its lips
- 57.37 | selkie/straw-2 | -18 dB
- 57.68 | snore-man-01 | -16 dB | and again

**18** (58.07-60.37)
- 58.17 | selkie/straw-1 | -16 dB | he shakes him
- 58.29 | bb-cloth-04 [AI] | -18 dB | shakes

**19** (60.37-62.57)
- 61.31 | lb/boy-laugh | -9 dB | a real child's laugh, cut at the stop
- 61.42 | tune: nylon guitar | -2 dB | A3
- 61.62, 62.22 | tune: nylon guitar | -2 dB | C4
- 61.66 | bb-cloth-03 [AI] | -22 dB | Bruno rubs his hair
- 61.82 | tune: nylon guitar | -2 dB | E4
- 62.02 | tune: nylon guitar | -2 dB | D4
- 62.42 | tune: nylon guitar | -2 dB | B3

**20a** (62.57-65.13)
- 64.00 | lb/boy-cry -> beast-throat-01, growl-dog-02, lion-growl-01 | 2 dB | THE CRY: a boy; at .5 s the voice breaks into a growl
- 65.13 | wind-chimney-01 (to 82.8) | -33 dB | night outside

**20b** (65.13-67.70)
- 65.98 | lb/bed-groan | -13 dB | the bed iron, through the wall
- 66.48 | growl-throat-02 | -18 dB | something breathes in there

**21** (67.70-70.80)
- 68.15 | bone-crack-01 + joint-1, size 0.05 | -6 dB | JOINT, small: a finger gets longer
- 68.25 | lb/bed-groan | -15 dB | the bed iron creaks as he grows
- 68.42 | bone-crack-02 + joint-2, size 0.12 | -6 dB | JOINT, small: a finger gets longer
- 68.77 | bone-crack-03 + joint-3, size 0.08 | -6 dB | JOINT, small: a finger gets longer
- 68.98 | bone-crack-03 + joint-4, size 0.22 | -5 dB | JOINT, small: a finger gets longer
- 69.15 | s2-string-02 [AI] | -10 dB | the ribbon cuts in
- 69.20 | leather-rub-01 | -14 dB | tight
- 69.39 | cloth-tear-01 | -8 dB | the cuff tears
- 69.77 | breath-scared-02 | -16 dB | Mama; she doesn't scream
- 70.00 | bone-crack-03 + joint-4, size 0.16 | -10 dB | JOINT: a claw closes round her hand
- 70.03, 70.27, 70.50 | nails-table-03 | -20 dB | very carefully
- 70.24 | bone-crack-01 + joint-5, size 0.21 | -10 dB | JOINT: a claw closes round her hand
- 70.47 | bone-crack-03 + joint-6, size 0.26 | -10 dB | JOINT: a claw closes round her hand

**22a** (70.80-71.90)
- 70.85 | lb/bed-groan | -15 dB | behind her the blanket rises
- 71.08 | bone-crack-02 + joint-2, size 0.34 | -10 dB | JOINT: one knob
- 71.25 | bb-breath-02 [AI] | -15 dB | her breath
- 71.50 | bone-crack-01 + joint-5, size 0.42 | -10 dB | JOINT: two

**22b** (71.90-72.87)

**22c** (72.87-74.17)
- 72.89 | bb-breath-04 [AI] | -16 dB | her breath; her lips count
- 74.12 | run-dirt-01 | -8 dB | they run

**23** (74.17-77.47)
- 74.23 | run-dirt-01 | -11 dB | Nico, lighter
- 74.47 | bone-crack-01 + joint-5, size 0.52 | -3 dB | JOINT: right arm
- 74.64, 75.04 | nails-table-01 | -14 dB | three claws come down on the tiles
- 74.67, 75.07 | nails-table-01 | -15 dB | three claws come down on the tiles
- 74.71, 75.11 | nails-table-01 | -17 dB | three claws come down on the tiles
- 74.89 | bone-crack-02 + joint-2, size 0.40 | -4 dB | JOINT: left arm
- 75.14 | lb/bed-groan | -12 dB | the bed under it
- 75.19 | bone-crack-03 + joint-4, size 0.66 | -2 dB | JOINT: hip
- 75.41 | bone-crack-01 + joint-1, size 0.55 | -3 dB | JOINT: the other hip
- 75.67 | bone-crack-03 + joint-6, size 0.86 | -1 dB | JOINT: the back, up to the beams
- 75.75 | floorboards-01 | -10 dB | the roof beams take its back
- 75.79 | steps-gravel-01 | -12 dB | Bruno stops him
- 76.03 | bone-crack-03 + joint-3, size 1.00 | 0 dB | JOINT: the head, last
- 76.49 | lb/howl-one (real, lowered) + howl-02 + lion-growl-01 | 5 dB | THE HOWL, full, only here

**24a** (77.47-78.70)
- 77.97 | selkie/beast-breath-1 | -9 dB | its breath at her ear
- 78.05 | hiss-mouth-02 | -18 dB | through its teeth

**24b** (78.70-80.47)
- 78.95 | metal-scrape-02 | -16 dB | her fingers find the first bolt
- 79.55 | metal-scrape-03 | -15 dB | the second
- 79.93 | bone-crack-02 + joint-2, size 0.10 | -12 dB | JOINT: one claw opens a finger
- 80.05 | selkie/beast-breath-2 | -12 dB | it breathes

**25a** (80.47-82.37)
- 82.36 | door-creak-real-04 | -12 dB | the wing swings

**25b** (82.37-84.07)
- 82.78 | door-slam-hall-01 | 1 dB | SHUT
- 82.78 | door-slam-real-01 | 1 dB | SHUT
- 83.23 | lb/klack-1 + lock-turn-02 | -1 dB | KLACK, shot 25b: the same waves every time
- 83.73 | lb/klack-2 + lock-turn-02 | -1 dB | KLACK, shot 25b: the same waves every time

**26** (84.07-86.47)
- 84.22, 84.76, 86.11 | knock-again-02 | -4 dB | fists on wood
- 84.49 | knock-again-03 | -6 dB | fists on wood
- 85.03, 85.57 | knock-again-02 | -5 dB | fists on wood
- 85.07 | body-fall-02 | -1 dB | Bruno's shoulder
- 85.07 | selkie/planks-2 | -5 dB | the door takes it
- 85.11 | selkie/latch | -12 dB | the bolts jump in their irons
- 85.30, 85.84 | knock-again-02 | -3 dB | fists on wood
- 85.49, 86.02 | golem-attic-thud-01 [AI] | -13 dB | inside: two big feet, slowly

**27** (86.47-89.87)
- 86.47 | wind-chimney-01 (to 91.7) | -37 dB
- 86.52 | bb-cloth-02 [AI] | -24 dB | his ear on the wood
- 86.57 | bb-breath-01 [AI] | -18 dB | he stops breathing

**28a** (89.87-91.70)
- 90.12 | bb-cloth-03 [AI] | -26 dB | he turns his head
- 91.19 | tune: nylon guitar | -6 dB | A3

**28b** (91.70-97.97)
- 91.70 | breath-slow-01 (to 95.2) | -34 dB | boys asleep
- 91.99, 93.57 | tune: nylon guitar | -6 dB | C4
- 92.71 | tune: nylon guitar | -6 dB | E4
- 93.01 | tune: nylon guitar | -6 dB | D4
- 94.29 | tune: nylon guitar | -6 dB | B3
- 95.01 | bone-crack-03 + joint-6, size 0.72 | -9 dB | JOINT, dry, under the seventh note
- 95.02 | tune: nylon guitar | -6 dB | B flat 2 + 3: WRONG, half a step off
- 96.55 | breath-dark-01 | -20 dB | his eyes open

**29** (97.97-100.37)
- 98.00 | lb/howl-one, lower, behind the door | 0 dB | THE LAST HOWL, cut off dead
- 98.82 | blow-out-02 | -21 dB | the light goes out: a tiny breath
- 98.84 | selkie/tap-1 | -26 dB | the wick
- 100.32 | lb/sheep-walk-01 (to 104.0) | -15 dB | the whole flock, alive

**30a** (100.37-103.60)
- 100.37 | lb/birds-plata-01 (to 105.8) | -22 dB | morning birds, Buenos Aires Province (hornero)
- 100.47 | steps-gravel-01 | -20 dB | the men come home
- 100.49 | sheep-02 | -15 dB | alive
- 101.79 | sheep-03 | -16 dB | a lamb jumps
- 103.05 | sheep-01 | -20 dB | far

**30b** (103.60-105.00)

**31a** (105.00-108.07)
- 105.55 | selkie/salt-1 | -19 dB | finger tips on dry earth
- 105.65 | selkie/salt-1 | -20 dB | finger tips on dry earth
- 105.72 | selkie/tap-1 | -24 dB | a finger on the sill
- 105.79 | selkie/salt-1 | -22 dB | finger tips on dry earth
- 105.88 | selkie/salt-1 | -24 dB | finger tips on dry earth
- 107.77 | hand-pat-02 | -23 dB | Nico's palm on the wood; after it nothing

**31b** (108.07-110.77)
- 109.02 | bb-breath-03 [AI] | -27 dB | he breathes once, waits
