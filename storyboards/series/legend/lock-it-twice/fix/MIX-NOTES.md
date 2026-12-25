# Lock it twice: the sound mix (`lock-mix.py` -> `out/l2/mix.wav`, 25 Dec 2026)

48 kHz stereo, 90.1667 s (= timing.json `end`). **-14.0 LUFS, true peak -1.9 dBTP.** Tightest line: L03, 4.7 dB (its smallest number in the table).
**The clock changed? Only run it again:** `python3 storyboards/series/legend/lock-it-twice/lock-mix.py` (numpy + ffmpeg, 1 to 2 min). The music is built inside the same run by `sound/score.py`, every time comes from timing.json. `--stems` writes the buses. This file is written by the run; its head is `sound/notes-head.md`.

## The idea, as built
- **KLACK** = one antique iron lock, two bolts, always the same two recordings at the same level (upper = klack-1, lower = klack-2). Shut: 3b (the lower one on "wolf") and 19b. Open: both in 18, ONE in 22b, then a hole where the second belongs. Nothing after "One more, Mama."
  - Opening is NOT the recording backwards, as the brief had it: played backwards it was heard by the listening tool as a tape effect. It is a short scrape of iron that runs into the same blow.
  - Under a word (3b, the first one in 18) the KLACK steps back about 5 dB so that the word is heard. So it is loudest in 19b and 22b.
- **The hiss**: Bruno's lantern hisses in 7-12 and 18, dies when it falls in 19, and is there again, very low, under the "morning" in 21-24. In the hole of 22b it is the only thing left.
- **Voices**: L09 L10 L12 L14 through wood, close; L19 behind the door; L23 L25 outside at the gap, almost dry; L20 L22 L24 in the barn; L15 L16 in the house.
- No howl in this film: the shot list has none.

## Music (`sound/score.py`), all recorded instruments
- A new lullaby of seven notes in D minor: A D F / E F C# / D. The last note is home.
- 1-3 quick low strings and the frame drum from the first frame. 4 one low string, a step down with every sentence. 5-6 guitar, one low note for each bed, then the first three notes of the lullaby for both faces.
- 7 everything stops at "Midnight." 8-12 one high string that bends upwards, a half step more with every line, heartbeat faster, low strings behind it from "I'm not Nico" on.
- 13 the lullaby on the guitar, six notes; the seventh is missing at the stripe. 14 a cello sings it far down, a wall grows over it.
- 15-19 the only full orchestra. The brass climbs with each joint, holds back under "Let go, my love", runs from 17 on, gets higher and faster in 18, breaks off dead at klack4.
- 20 none. 21-22 the lullaby in D major, complete: guitar and accordion. 23a it begins once more and is cut in the middle of a note at `moon`. 24 none.

## Cues with no effect of their own
- `laughCry`: her laugh falls into the word "cold"; a small breath-laugh comes straight after the line instead.
- `black`: silence.
- 13b "Outside, far away, Bruno shouts" (STORY.md): **missing**. There is no take of Bruno shouting, and the recordings tried far away sounded like a cow or a baby to the listening tool. The shot has only her breath and the stopped tune.

## Checked by machine (nobody has listened yet)
- Speech recognition (faster-whisper small.en) on the whole finished mix reads all 25 lines correctly. Cut out alone, L02 is read as "Walk it twice".
- earshot (a listening model), each sound against 3 or 4 other descriptions. **Recognised**: the KLACK that opens, the frame splitting, the beast's breath in 18, the lantern falling, the breath after the silence, the bird, the lantern's wire, the music of 1-3, 8-12, 13, 15-19 and 21-23.
- **Not clear to it, so a guess until Jonny listens**: the slam in 3 (a drum, a gunshot), the bump in 4 (a footstep), the dogs' whine (a creaking door), the ropes (a gunshot), KLACK shut (half lock, half door slam), the sleeve (paper or a zipper), the claws in straw (a crackling fire), the lantern's hiss (a fire), the puff at the end (a breath out, not a candle), the guitar in 5-6 (guitar, but nearly as much "video game music").
- The levels, the silences and the line margins below are measured, not judged.


## Silences (only the breath of room stays; dB in the finished file)
| where | from | to | level |
|---|---|---|---|
| 7 after 'Midnight.' | 19.06 | 21.67 | -63.0 |
| 12 before the ropes snap | 39.93 | 41.19 | -65.1 |
| 20 after 'Then it stopped.' | 71.92 | 73.15 | -57.7 |
| 22b where the second KLACK belongs | 82.07 | 82.45 | -52.3 |
| 24 after the light | 89.57 | 89.66 | -64.8 |

## Voice over the rest, dB (goal 6 or more; a line with a pause is measured piece by piece)
all = K-weighted; phone = 300-3400 Hz; 1-4 = 1-4 kHz, the consonants; trim = how far the rest was pulled down for this line on top of the normal ducking.
| line | voice | from | all | phone | 1-4 | trim |
|---|---|---|---|---|---|---|
| L01 | N | 0.35 | 9.3 | 12.2 | 14.7 | 0.0 |
| L01 | N | 1.31 | 9.3 | 11.9 | 13.6 | 0.0 |
| L02 | C | 2.71 | 11.2 | 13.4 | 15.8 | 0.0 |
| L03 | N | 3.97 | 7.3 | 9.3 | 10.2 | -6.0 |
| L03 | N | 5.18 | 6.4 | 7.4 | 4.7 | 0.0 |
| L04 | M | 7.5 | 13.5 | 15.2 | 15.2 | 0.0 |
| L04 | M | 8.93 | 16.2 | 18.8 | 19.5 | 0.0 |
| L04 | M | 9.93 | 9.1 | 11.5 | 10.9 | 0.0 |
| L05 | M | 11.15 | 14.0 | 17.5 | 21.6 | 0.0 |
| L05 | M | 12.37 | 13.1 | 16.6 | 21.5 | 0.0 |
| L06 | N | 13.49 | 12.4 | 15.3 | 18.7 | 0.0 |
| L07 | N | 15.82 | 14.8 | 15.8 | 17.6 | 0.0 |
| L08 | N | 19.04 | 36.7 | 35.2 | 35.6 | 0.0 |
| L09 | C | 22.14 | 21.7 | 24.8 | 20.9 | 0.0 |
| L09 | C | 23.56 | 14.9 | 13.7 | 13.0 | 0.0 |
| L09 | C | 25.14 | 19.6 | 19.3 | 13.9 | 0.0 |
| L10 | C | 26.64 | 19.4 | 22.6 | 21.3 | 0.0 |
| L10 | C | 27.83 | 20.6 | 23.3 | 21.9 | 0.0 |
| L10 | C | 29.08 | 10.6 | 13.9 | 10.3 | 0.0 |
| L11 | B | 31.22 | 17.5 | 19.2 | 15.7 | 0.0 |
| L12 | C | 33.28 | 16.0 | 18.5 | 12.8 | -2.4 |
| L12 | C | 34.35 | 13.2 | 15.8 | 15.7 | -0.2 |
| L13 | B | 36.52 | 13.0 | 14.9 | 13.3 | 0.0 |
| L14 | C | 38.08 | 11.7 | 14.3 | 12.0 | 0.0 |
| L14 | C | 39.18 | 9.6 | 13.5 | 15.3 | 0.0 |
| L15 | C | 42.65 | 15.1 | 17.4 | 24.1 | 0.0 |
| L15 | C | 43.57 | 12.2 | 12.4 | 17.5 | 0.0 |
| L16 | M | 46.33 | 21.2 | 24.4 | 25.9 | 0.0 |
| L17 | M | 53.09 | 9.8 | 13.1 | 14.2 | 0.0 |
| L18 | N | 57.8 | 7.5 | 11.1 | 7.4 | -11.4 |
| L19 | C | 60.94 | 10.2 | 15.7 | 10.2 | -12.7 |
| L19 | C | 61.77 | 7.7 | 10.6 | 7.6 | -3.5 |
| L20 | C | 64.68 | 7.2 | 11.4 | 11.3 | -9.4 |
| L21 | N | 68.15 | 11.4 | 15.0 | 13.8 | 0.0 |
| L21 | N | 71.13 | 46.8 | 46.1 | 51.1 | 0.0 |
| L22 | B | 75.18 | 7.8 | 8.7 | 14.2 | 0.0 |
| L22 | B | 75.83 | 10.4 | 10.3 | 15.1 | 0.0 |
| L23 | C | 77.25 | 13.7 | 17.4 | 18.4 | 0.0 |
| L23 | C | 78.16 | 10.4 | 15.8 | 17.2 | 0.0 |
| L24 | C | 82.77 | 13.9 | 13.1 | 20.2 | 0.0 |
| L24 | C | 83.82 | 34.2 | 39.0 | 36.7 | 0.0 |
| L25 | C | 86.83 | 35.0 | 37.0 | 32.2 | 0.0 |
| L25 | C | 87.64 | 38.0 | 50.5 | 43.3 | 0.0 |

## Sound list
Time in s. Level before ducking: 0 dB = about as loud as a spoken line; beds: average level. [AI] = a generated sound of the shelf, all others are recordings. The music has no rows: its notes are in `sound/score.py`.

**1** (0.00-2.30, BARN)
- 0.00 | wind-grass-01 (to 13.4) | -21 dB | night wind in dry grass
- 0.00 | crickets-one-01 (to 5.1) | -34 dB | one cricket; it stops when the door is shut
- 0.00 | wind-chimney-02, dull | -62 dB | a breath of room under everything, also under the silences
- 0.35 | bb-cloth-02 [AI] | -18 dB | his poncho; he pushes the key up to him
- 0.42 | lb/lantern | -21 dB | the big key, iron
- 0.55 | selkie/straw-2 | -20 dB | up on his toes

**2** (2.30-3.77, KEYF)
- 2.91 | hand-pat-03 | -21 dB | his hand closes on it
- 3.57 | lb/lantern-2 | -22 dB | Bruno takes the key

**3a** (3.77-5.10, SWING)
- 3.82 | door-heavy-01 | -10 dB | the heavy wing swings
- 3.99 | wind-whistle-01 | -18 dB | air pushed by the wing
- 4.78 | door-slam-hall-01 | -2 dB | SLAM
- 4.78 | door-slam-real-01 | -3 dB | SLAM, wood
- 4.88 | selkie/salt-1 | -23 dB | dust

**3b** (5.10-7.27, LOCKB)
- 5.45 | metal-scrape-01 | -16 dB | the key turns
- 5.87 | lb/klack-1 + lock-turn-02 | -1 dB | KLACK, shot 3b: the upper bolt, shut
- 6.28 | metal-scrape-03 | -17 dB | the key turns again
- 6.62 | lb/klack-2 + lock-turn-02 | -1 dB | KLACK, shot 3b: the lower bolt, shut
- 6.74 | selkie/salt-2 | -21 dB | rust falls

**4a** (7.27-8.83, MAMAKEY)
- 7.52 | s2-string-02 [AI] | -18 dB | the cord goes over his head
- 7.90 | lb/lantern | -20 dB | the key falls on his chest

**4b** (8.83-11.03, MAMAC)
- 8.91 | bb-cloth-03 [AI] | -20 dB | her hand on the black band
- 10.38 | body-fall-03 | -4 dB | BUMP: somebody sits down against the door, inside
- 10.38 | selkie/planks-2 | -17 dB | the door gives a little
- 10.41 | lb/lock-tug | -12 dB | the lock hops
- 10.47 | breath-scared-02 | -16 dB | Mama
- 10.54 | selkie/salt-1 | -22 dB | dust

**4c** (11.03-13.33, BRUNOC)
- 11.23 | hand-pat-02 | -21 dB | her hand on his cheek
- 12.98 | lb/lantern-2 | -23 dB | his hand closes round the key
- 13.28 | wind-howl-01 (to 15.8) | -22 dB | the wind in the empty room

**5** (13.33-15.70, GLIDE)
- 13.35 | lb/bed-groan | -20 dB | an empty bed ticks in the draught
- 13.68 | cloth-flap-01 | -23 dB | black bands move
- 13.87 | selkie/bed-creak | -20 dB | an empty bed ticks in the draught
- 14.39 | lb/bed-groan | -20 dB | an empty bed ticks in the draught
- 14.90 | selkie/bed-creak | -20 dB | an empty bed ticks in the draught
- 15.42 | lb/bed-groan | -20 dB | an empty bed ticks in the draught

**6a** (15.70-17.13, TWINB)
- 15.70 | wind-grass-01 (to 17.1) | -27 dB | 
- 15.72 | selkie/straw-1 | -23 dB | straw under him
- 16.37 | s2-string-03 [AI] | -20 dB | the ribbon
- 17.11 | wind-chimney-02 (to 18.6) | -30 dB | the warm room; wind far outside

**6b** (17.13-18.60, TWINH)
- 17.23 | mp-rustle-01 [AI] | -15 dB | Mama pulls the blanket up
- 17.87 | iz-kiss-01 [AI] | -26 dB | a kiss

**7** (18.60-21.40, VIGIL)
- 18.60 | wind-grass-01 (to 19.1) | -22 dB | night; stops dead at 'Midnight'
- 18.60 | crickets-01 (to 19.1) | -30 dB | crickets, stop dead at 'Midnight'
- 18.60 | fire-crackle-02 (to 19.1) | -27 dB | the lantern beside Bruno hisses
- 18.60 | dog-pant-01 | -21 dB | a dog pants; it stops at 'Midnight'
- 18.78 | lb/rope-1 | -23 dB | a dog's rope

**8** (21.40-25.07, GAPB)
- 21.65 | wind-grass-01 (to 39.9) | -30 dB | the night comes back, thinner
- 21.70 | fire-crackle-02 (to 39.9) | -32 dB | the lantern hisses
- 21.70 | selkie/salt-1 | -15 dB | finger tips on dry earth
- 21.75 | selkie/tap-1 | -20 dB | a finger under the door
- 21.83 | selkie/salt-1 | -16 dB | finger tips on dry earth
- 22.00 | selkie/salt-1 | -17 dB | finger tips on dry earth
- 22.04 | gasp-03 | -20 dB | Bruno breathes in and holds it
- 22.05 | selkie/tap-1 | -20 dB | a finger under the door
- 22.11 | selkie/salt-1 | -18 dB | finger tips on dry earth
- 22.32 | selkie/salt-1 | -19 dB | finger tips on dry earth
- 22.37 | selkie/tap-1 | -20 dB | a finger under the door

**8b** (25.07-26.40, GAPB)
- 25.22 | hand-pat-02 | -23 dB | a small hand turns over
- 25.27 | selkie/salt-2 | -26 dB | 

**9a** (26.40-28.17, BEND)
- 26.45 | bb-cloth-04 [AI] | -18 dB | he bends down
- 26.67 | selkie/straw-2 | -23 dB | 
- 26.80 | lb/lantern-2 | -28 dB | the key at his neck

**9a2** (28.17-32.13, BEND)
- 30.91 | breath-scared-01 | -20 dB | his breath
- 31.89 | selkie/salt-1 | -20 dB | the fingers pull back

**9b** (32.13-33.17, ARM)
- 32.21 | bb-cloth-02 [AI] | -9 dB | THE ARM shoots out
- 32.23 | selkie/salt-1 | -10 dB | grit flies
- 32.24 | thump-wood-01 | -9 dB | it hits the sill
- 32.39 | breath-scared-02 | -15 dB | Bruno
- 32.85 | run-gravel-01 | -12 dB | he jumps back

**10** (33.17-36.07, ARM)
- 33.75 | s2-string-03 [AI] | -15 dB | small fingers tear at the bow
- 34.07 | s2-string-01 [AI] | -16 dB | again
- 34.41 | cloth-tear-03 | -16 dB | the knot gives
- 34.96 | bb-cloth-03 [AI] | -19 dB | the ribbon falls
- 34.99 | selkie/salt-2 | -21 dB | into the dust
- 35.38 | hand-pat-01 | -23 dB | the bare wrist turns over

**11** (36.07-39.40, KEYCH)
- 36.17 | hand-pat-03 | -14 dB | the key against his chest
- 36.17 | lb/lantern | -21 dB | the key
- 36.19 | dog-whine-01 | -20 dB | a dog whines, very low, nearer and nearer
- 36.62 | steps-gravel-01 | -15 dB | a step back
- 38.23 | steps-gravel-02 | -18 dB | he turns

**12** (39.40-42.30, DOGS)
- 41.20 | lb/rope-2 | -13 dB | taut
- 41.30 | stick-snap-01 | -6 dB | A ROPE SNAPS
- 41.30 | cloth-tear-03 | -8 dB | its fibres
- 41.31 | lb/rope-2 | -13 dB | taut
- 41.41 | stick-snap-01 | -7 dB | A ROPE SNAPS
- 41.41 | cloth-tear-03 | -9 dB | its fibres
- 41.46 | run-dirt-01 | -8 dB | paws, past us and away
- 41.46 | run-dirt-01 | -9 dB | paws, past us and away
- 41.46 | run-dirt-01 | -10 dB | paws, past us and away
- 41.50 | dog-whine-04 | -14 dB | one yelps, running
- 42.28 | wind-chimney-02 (to 49.6) | -29 dB | the house; wind far outside

**13a** (42.30-44.67, FORE)
- 42.42 | s2-sheet-01 [AI] | -22 dB | she strokes his hand
- 43.16 | s2-sheet-05 [AI] | -23 dB | again
- 43.85 | s2-sheet-01 [AI] | -23 dB | again

**13b** (44.67-46.03, HOLD)
- 44.87 | bb-cloth-02 [AI] | -20 dB | the cuff goes back
- 45.39 | bb-breath-02 [AI] | -20 dB | her breath stops

**14a** (46.03-47.10, LOOKS)
- 46.13 | lb/bed-groan | -15 dB | behind her the blanket rises
- 46.15 | bone-crack-02 + joint-2, size 0.34 | -12 dB | JOINT: one knob
- 46.88 | bone-crack-01 + joint-5, size 0.42 | -9 dB | JOINT: two

**14b** (47.10-49.63, HOLD)
- 47.35 | bone-crack-01 + joint-1, size 0.05 | -6 dB | JOINT: a finger gets longer
- 47.45 | lb/bed-groan | -16 dB | the bed iron creaks as he grows
- 47.60 | bone-crack-02 + joint-2, size 0.14 | -6 dB | JOINT: a finger gets longer
- 47.79 | bone-crack-03 + joint-3, size 0.08 | -6 dB | JOINT: a finger gets longer
- 47.97 | whimper-woman-01 | -21 dB | Mama; she doesn't scream
- 48.04 | bone-crack-03 + joint-4, size 0.22 | -5 dB | JOINT: a finger gets longer
- 48.10 | cloth-tear-01 | -9 dB | the cuff tears
- 48.20 | bone-crack-01 + joint-5, size 0.30 | -4 dB | JOINT: a finger gets longer
- 48.42 | bone-crack-03 + joint-6, size 0.38 | -4 dB | JOINT: a finger gets longer
- 48.65 | bone-crack-03 + joint-4, size 0.16 | -9 dB | JOINT: a claw closes round her hand
- 48.68 | nails-table-03 | -18 dB | very carefully
- 48.89 | bone-crack-01 + joint-5, size 0.21 | -9 dB | JOINT: a claw closes round her hand
- 48.92 | nails-table-03 | -18 dB | very carefully
- 49.12 | bone-crack-03 + joint-6, size 0.26 | -9 dB | JOINT: a claw closes round her hand
- 49.15 | nails-table-03 | -18 dB | very carefully
- 49.25 | leather-rub-01 | -17 dB | it holds
- 49.63 | wind-grass-01 (to 65.8) | -21 dB | the yard

**15** (49.63-52.63, RUN)
- 49.73 | bone-crack-01 + joint-5, size 0.52 | -3 dB | JOINT: right arm
- 49.85 | nails-table-01 | -12 dB | three claws on the tiles
- 49.89 | nails-table-01 | -14 dB | three claws on the tiles
- 49.93 | nails-table-01 | -15 dB | three claws on the tiles
- 50.03 | bone-crack-02 + joint-2, size 0.40 | -4 dB | JOINT: left arm
- 50.13 | nails-table-01 | -12 dB | three claws on the tiles
- 50.17 | nails-table-01 | -14 dB | three claws on the tiles
- 50.18 | run-gravel-01 | -9 dB | Bruno runs in
- 50.21 | nails-table-01 | -15 dB | three claws on the tiles
- 50.26 | lb/bed-groan | -12 dB | the bed under it
- 50.31 | bone-crack-03 + joint-4, size 0.66 | -2 dB | JOINT: hip
- 50.53 | bone-crack-01 + joint-1, size 0.55 | -3 dB | JOINT: the other hip
- 50.78 | bone-crack-03 + joint-6, size 0.86 | -1 dB | JOINT: the back, up to the beams
- 50.86 | floorboards-01 | -8 dB | the beams take its back
- 51.13 | bone-crack-03 + joint-3, size 1.00 | 0 dB | JOINT: the head, last
- 51.18 | bb-cloth-02 [AI] | -12 dB | he takes her arm
- 51.38 | selkie/beast-breath-1 | -8 dB | its breath, for the first time

**16a** (52.63-55.03, OVER)
- 52.68 | selkie/beast-breath-2 | -10 dB | breath at her ear
- 52.75 | bb-breath-04 [AI] | -20 dB | hers
- 54.71 | hiss-mouth-02 | -17 dB | through its teeth

**16b** (55.03-57.43, GRIP)
- 55.33 | bone-crack-02 + joint-2, size 0.26 | -4 dB | JOINT: claw 1 opens
- 55.36 | nails-table-02 | -13 dB | it lets go
- 55.88 | bone-crack-03 + joint-4, size 0.32 | -4 dB | JOINT: claw 2 opens
- 55.91 | nails-table-02 | -13 dB | it lets go
- 56.10 | leather-rub-01 | -12 dB | the third one holds
- 56.53 | cloth-tear-02 | -1 dB | THE SLEEVE RIPS
- 56.55 | cloth-tear-01 | -5 dB | rips
- 56.69 | whimper-woman-01 | -12 dB | Mama is free
- 56.98 | bb-cloth-03 [AI] | -18 dB | the black band swings on the claw
- 57.33 | run-gravel-01 | -6 dB | they run
- 57.38 | barefoot-run-01 | -12 dB | she, barefoot
- 57.43 | wind-howl-02 (to 65.8) | -23 dB | a gust behind them

**17a** (57.43-58.93, YARD)
- 57.45 | breath-panic-01 | -16 dB | their breath
- 57.68 | branch-crack-01 | -3 dB | THE DOOR FRAME SPLITS
- 57.70 | wood-crack-01 | -6 dB | splinters
- 57.73 | selkie/planks-3 | -8 dB | planks and plaster
- 58.13 | branch-crack-02 | 0 dB | THE DOOR FRAME SPLITS
- 58.15 | wood-crack-01 | -4 dB | splinters
- 58.18 | selkie/planks-3 | -6 dB | planks and plaster

**17b** (58.93-60.50, YARD)
- 59.24 | ship-groan-01 | -3 dB | THE ONE LONG STEP: it creaks like a ship
- 59.38 | bone-crack-03 + joint-6, size 0.80 | -4 dB | JOINT: the shoulder
- 59.38 | wind-whistle-01 | -12 dB | air under it
- 59.70 | bone-crack-03 + joint-3, size 0.90 | -3 dB | JOINT: the knee
- 60.03 | body-fall-04 | 1 dB | THE GROUND
- 60.03 | golem-attic-thud-01 [AI] | -2 dB | the ground, deep
- 60.05 | stone-crush-01 | -9 dB | gravel jumps

**18** (60.50-64.13, KEYMISS)
- 60.50 | fire-crackle-02 (to 65.8) | -30 dB | the lantern at the barn door
- 60.55 | keys-jingle-02 | -18 dB | his hands shake
- 60.87 | lb/lock-tug | -10 dB | iron on iron
- 60.91 | metal-scrape-01 | -8 dB | THE KEY SCRATCHES PAST
- 60.92 | selkie/beast-breath-1 | -9 dB | it comes closer
- 61.32 | lb/lock-tug | -10 dB | iron on iron
- 61.36 | metal-scrape-03 | -4 dB | THE KEY SCRATCHES PAST
- 61.75 | lb/lock-tug | -5 dB | the key goes in
- 61.77 | metal-scrape-02 | -13 dB | it turns
- 62.00 | lb/klack-1 + lock-turn-02 (opening) | -1 dB | KLACK, shot 18: the upper bolt, back
- 62.00 | selkie/beast-breath-1 | -7 dB | it comes closer
- 62.30 | lb/klack-2 + lock-turn-02 (opening) | -1 dB | KLACK, shot 18: the lower bolt, back
- 62.65 | bone-crack-03 + joint-3, size 0.85 | -4 dB | JOINT: a step, close
- 62.70 | lion-growl-01 | -8 dB | and its throat
- 62.95 | selkie/beast-breath-1 | -4 dB | it comes closer
- 64.03 | door-heavy-01 | -8 dB | the wing flies open

**19a** (64.13-65.90, FALLIN)
- 64.23 | body-fall-01 | -8 dB | they fall in
- 64.27 | selkie/straw-2 | -12 dB | straw
- 65.16 | door-heavy-01 | -7 dB | Bruno hangs on the door
- 65.78 | door-slam-hall-01 | 1 dB | SHUT
- 65.78 | door-slam-real-01 | 1 dB | SHUT

**19b** (65.90-67.93, LOCKIN)
- 66.30 | lb/klack-1 + lock-turn-02 | -1 dB | KLACK, shot 19b: the upper bolt, shut
- 66.75 | lb/klack-2 + lock-turn-02 | -1 dB | KLACK, shot 19b: the lower bolt, shut
- 67.09 | lb/lantern | -12 dB | it falls
- 67.15 | glass-break-03, through the door | -10 dB | outside: the lantern falls, its glass
- 67.41 | lb/lantern-2 | -16 dB | it rolls
- 67.45 | sizzle-01 | -23 dB | and goes out

**20a** (67.93-71.00, GAPIN)
- 68.05 | nails-table-01 | -9 dB | three claws come in under the door
- 68.12 | nails-table-02 | -9 dB | three claws come in under the door
- 68.13 | rock-scrape-01 | -16 dB | nails on the sill
- 68.19 | nails-table-03 | -9 dB | three claws come in under the door
- 68.27 | mp-scratch-01 [AI] | -20 dB | scratching at the wood, for hours
- 68.45 | selkie/straw-2 | -12 dB | THE CLAWS feel through the straw, left to right
- 68.58 | breath-scared-02 | -20 dB | three people breathe
- 68.59 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 68.69 | nails-table-02 | -16 dB | a nail on a stone
- 68.88 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 68.96 | selkie/straw-2 | -11 dB | THE CLAWS feel through the straw, left to right
- 69.06 | nails-table-01 | -16 dB | a nail on a stone
- 69.25 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 69.31 | breath-scared-02 | -21 dB | they breathe
- 69.34 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 69.44 | nails-table-03 | -16 dB | a nail on a stone
- 69.63 | selkie/straw-2 | -12 dB | THE CLAWS feel through the straw, left to right
- 69.71 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 69.78 | s2-scared-01 [AI] | -21 dB | Mateo
- 69.81 | nails-table-02 | -16 dB | a nail on a stone
- 69.93 | selkie/straw-1 | -18 dB | three pairs of feet pull back
- 69.95 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 70.25 | rock-scrape-01 | -13 dB | they slide out, over the wood
- 70.28 | rock-scrape-01 | -15 dB | they slide out, over the wood
- 70.30 | selkie/straw-1 | -15 dB | straw goes with them
- 70.31 | rock-scrape-01 | -17 dB | they slide out, over the wood

**20b** (71.00-73.17, HUDDLE)

**21a** (73.17-74.73, GAPIN)
- 73.18 | breath-scared-01 | -22 dB | Bruno breathes again
- 73.52 | fire-crackle-02 (to 86.0) | -35 dB | the SAME lantern hiss, very low, under the 'morning'
- 73.92 | selkie/straw-1 | -24 dB | a toe in the light
- 74.14 | lb/birds-plata | -20 dB | ONE bird (hornero, Buenos Aires Province)

**21b** (74.73-76.93, HUDDLE)
- 76.09 | sigh-man-02 | -21 dB | Bruno lets go of his breath
- 76.16 | bb-cloth-03 [AI] | -21 dB | his head on her shoulder
- 76.43 | lb/birds-plata | -21 dB | ONE bird (hornero, Buenos Aires Province)

**22a** (76.93-79.17, HUDDLE)
- 77.71 | lb/birds-plata | -24 dB | ONE bird (hornero, Buenos Aires Province)
- 77.77 | sob-woman-01 | -20 dB | Mama laughs and cries

**22a2** (79.17-80.70, HUDDLE)
- 80.16 | s2-skirt-04 [AI] | -20 dB | she gets up
- 80.34 | sob-woman-01 | -21 dB | laughs and cries

**22b** (80.70-82.47, LOCKIN)
- 80.80 | lb/lantern | -21 dB | her hand on the key
- 81.17 | metal-scrape-01 | -14 dB | it turns
- 81.65 | lb/klack-1 + lock-turn-02 (opening) | -1 dB | KLACK, shot 22b: the upper bolt, back

**23a** (82.47-83.73, CRACK)
- 82.52 | bb-cloth-02 [AI] | -21 dB | Mateo at the crack
- 83.73 | wind-grass-01 (to 86.1) | -34 dB | the night outside

**23b** (83.73-84.87, MOON)

**23c** (84.87-86.07, LANT)
- 84.89 | bone-crack-01 + joint-1, size 0.24 | -8 dB | JOINT: three claws round the ring
- 84.97 | lb/lantern-2 | -16 dB | the lantern in its claws
- 85.05 | hinge-squeal-01 | -14 dB | the lantern's wire, tiny
- 86.04 | fire-crackle-02 (to 89.2) | -38 dB | the lantern at the gap

**24** (86.07-90.17, LASTK)
- 86.19 | s2-scared-03 [AI] | -21 dB | Mateo's breath
- 86.49 | hinge-squeal-01 | -24 dB | the lantern's wire, tiny
- 88.62 | hinge-squeal-01 | -27 dB | the lantern's wire, tiny
- 89.21 | blow-out-03 | -15 dB | a small puff: the light is out
