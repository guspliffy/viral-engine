# Lock it twice: the sound mix (`lock-mix.py` -> `out/l2/mix.wav`, 25 Dec 2026, story v4)

48 kHz stereo, 92.3667 s (= timing.json `end`). **-14.0 LUFS, true peak -1.9 dBTP.** Tightest line: L18, 4.8 dB (its smallest number in the table).
**The clock changed? Only run it again:** `python3 storyboards/series/legend/lock-it-twice/lock-mix.py` (numpy + ffmpeg, 1 to 2 min). The music is built inside the same run by `sound/score.py`, every time comes from timing.json. `--stems` writes the buses. This file is written by the run; its head is `sound/notes-head.md`.

## The idea, as built
- **KLACK** = one antique iron lock, two bolts, always the same two recordings at the same level (upper = klack-1, lower = klack-2). Shut: 3b, in the quiet after the slam with no voice on them (here the viewer learns them), and 19b. Open: the upper one in 18b on "opened", the lower one 2.8 s later in 18c, ONE in 22b, then a hole where the second belongs.
- **The key that grinds** (`grind()`) comes before every KLACK: a real old key working in its lock. In the last shot it comes once more, slower and very quiet (cue `lastTurn`), and NO bolt follows, ever.
- **3w, the first fright**: the air is sucked in, 0.2 s of nothing under the voice, then on `wolfFace` one blow (orchestra, piano strings, a roar, a dog's snap, scraped strings), a dog's growl that rises, and the slam cuts it off dead. The blow sits in the tiny gap before "becomes".
  - Opening is NOT the recording backwards, as the brief had it: played backwards it was heard by the listening tool as a tape effect. It is a short scrape of iron that runs into the same blow.
  - Under a word (only the one on "opened") the KLACK steps back about 5 dB so that the word is heard. Its first 0.08 s stays whole.
- **The hiss**: Bruno's lantern hisses in 7-12 and 18, keeps burning when it falls in 19b and goes away with the lantern (`lanternDrag`: tin over the ground, two slow pulls, the second one further off, with one squeak of its wire). It is there again, very low, with two hardly audible squeaks of the same wire, under the "morning" in 21-23a, and very near in 23c. In the hole of 22b it is the only thing left.
- **Memories** (9s and 10m, in the straw): the night is cut off, a small warm dry room. 10m also has one guitar note, and "He gave it to me!" without the wood; "He swore" is behind the door again.
- **9a4**: 0.2 s of nothing after "wrist.", then the arm.
- **Voices**: L09 L10 L12 L14 through wood, close; L19 behind the door; L23 L25 outside at the gap, almost dry; L20 L22 in the barn; L15 L16 in the house.
- No howl in this film: the shot list has none.

## Music (`sound/score.py`), all recorded instruments
- A new lullaby of seven notes in D minor: A D F / E F C# / D. The last note is home.
- 1-3a quick low strings and the frame drum from the first frame, they hurry. 3w one wrong chord of the whole orchestra, cut off by the slam. 3b none. 4 one low string, a step down with every sentence. 5-6 guitar, one low note for each bed, then the first three notes of the lullaby for both faces.
- 7 everything stops at "Midnight." 8-12 one high string that bends upwards, a half step more with every line, heartbeat faster, low strings behind it from "I'm not Nico" on.
- 13 the lullaby on the guitar, six notes; the seventh is missing at the stripe. 14 a cello sings it far down, a wall grows over it.
- 15-19 the only full orchestra. The brass climbs with each joint, holds back under "Let go, my love", runs from 17 on, climbs over both bolts in 18-18c, higher and faster, breaks off dead at klack4.
- 20 none. 21-22 the lullaby in D major, complete: guitar and accordion. 23a it begins once more and is cut in the middle of its third note at `moon`. 23b-24 none.

## Cues with no effect of their own
- `laughCry`: her laugh falls into the word "cold"; a small breath-laugh comes straight after the line instead.
- `black`: silence. `lastLine`: the voice itself.
- 13b "Outside, far away, Bruno shouts" (STORY.md): **missing**. There is no take of Bruno shouting, and the recordings tried far away sounded like a cow or a baby to the listening tool. The shot has only her breath and the stopped tune.

## Checked by machine (nobody has listened yet)
- Speech recognition (faster-whisper small.en) on the whole finished mix: all 24 lines are read; only "It's" of L22 is missing there, cut out alone L22 is read right.
- earshot (a listening model), each new sound against 4 or 5 other descriptions. **Recognised**: the face in 3w (only without the voice; with it the tool says pig or video game), its growl, the slam, KLACK KLACK in 3b, the KLACK that opens, the lantern tipping over (coins second), the drag, the far dog in 23b (a baby second), the guitar note of 10m, the wire and the breath in 23c, the last turn of the key, the music of 1-3 and 18.
- **Not clear to it, so a guess until Jonny listens**: the grinding key in 18b together with the rattling lock and keys (coins, a zipper).
- From the first mix, unchanged since. Recognised: the frame splitting, the beast's breath, the breath after the silence, the bird, the music of 8-12, 13, 15-17 and 21-22. Not clear: the bump in 4 (a footstep), the dogs' whine (a creaking door), the ropes (a gunshot), the sleeve (paper or a zipper), the claws in straw (a crackling fire), the lantern's hiss (a fire), the puff at the end (a breath out, not a candle).
- The levels, the silences and the line margins below are measured, not judged.


## Silences (only the breath of room stays; dB in the finished file)
| where | from | to | level |
|---|---|---|---|
| 3w before the face, under the voice | 5.41 | 5.62 | -66.7 |
| 9a4 before the arm | 31.8 | 32.02 | -62.2 |
| 7 after 'Midnight.' | 17.52 | 20.14 | -61.6 |
| 12 before the ropes snap | 39.75 | 41.01 | -65.6 |
| 20 after 'Then it stopped.' | 74.39 | 75.48 | -59.8 |
| 22b where the second KLACK belongs | 83.9 | 84.21 | -49.7 |
| 24 after the light | 91.75 | 91.87 | -58.7 |

## Voice over the rest, dB (goal 6 or more; a line with a pause is measured piece by piece)
all = K-weighted; phone = 300-3400 Hz; 1-4 = 1-4 kHz, the consonants; trim = how far the rest was pulled down for this line on top of the normal ducking.
| line | voice | from | all | phone | 1-4 | trim |
|---|---|---|---|---|---|---|
| L01 | N | 0.15 | 7.7 | 10.8 | 14.6 | 0.0 |
| L01 | N | 1.11 | 7.6 | 9.9 | 12.1 | 0.0 |
| L02 | C | 2.51 | 10.7 | 13.2 | 16.1 | -0.6 |
| L03 | N | 3.77 | 7.3 | 9.6 | 11.2 | -6.9 |
| L03 | N | 4.98 | 7.3 | 9.1 | 10.2 | -6.3 |
| L03 | N | 5.71 | 7.2 | 11.9 | 9.6 | -10.4 |
| L04 | M | 8.29 | 14.2 | 17.4 | 16.7 | 0.0 |
| L04 | M | 10.63 | 12.5 | 14.0 | 12.1 | 0.0 |
| L05 | M | 11.66 | 9.4 | 11.5 | 13.7 | 0.0 |
| L05 | M | 12.88 | 17.5 | 19.9 | 19.6 | 0.0 |
| L07 | N | 14.4 | 17.7 | 17.7 | 21.9 | 0.0 |
| L08 | N | 17.5 | 36.6 | 35.1 | 34.8 | 0.0 |
| L09 | C | 20.6 | 21.6 | 24.8 | 20.8 | 0.0 |
| L09 | C | 22.02 | 15.0 | 13.8 | 13.1 | 0.0 |
| L09 | C | 23.6 | 19.7 | 19.3 | 14.0 | 0.0 |
| L10 | C | 25.1 | 19.5 | 22.9 | 21.3 | 0.0 |
| L10 | C | 26.29 | 20.4 | 23.0 | 21.8 | 0.0 |
| L10 | C | 27.54 | 10.6 | 13.9 | 10.2 | 0.0 |
| L11 | B | 29.68 | 17.6 | 19.2 | 15.3 | 0.0 |
| L11 | B | 30.96 | 13.5 | 14.7 | 11.4 | 0.0 |
| L12 | C | 33.1 | 16.4 | 18.6 | 12.8 | -2.5 |
| L12 | C | 34.17 | 13.2 | 15.9 | 15.8 | -0.4 |
| L13 | B | 36.34 | 13.8 | 15.5 | 13.5 | 0.0 |
| L14 | C | 37.9 | 11.7 | 14.3 | 12.3 | 0.0 |
| L14 | C | 39.0 | 10.3 | 14.1 | 15.7 | 0.0 |
| L15 | C | 42.47 | 14.5 | 16.5 | 23.8 | 0.0 |
| L15 | C | 43.39 | 12.4 | 12.6 | 17.6 | 0.0 |
| L16 | M | 48.25 | 21.1 | 24.6 | 25.8 | 0.0 |
| L17 | M | 55.01 | 9.8 | 13.0 | 14.0 | 0.0 |
| L18 | N | 59.72 | 9.1 | 11.5 | 6.8 | -11.1 |
| L18 | N | 62.61 | 6.1 | 8.2 | 4.8 | -12.7 |
| L19 | C | 64.51 | 9.8 | 14.6 | 10.4 | -11.3 |
| L19 | C | 65.34 | 9.8 | 13.0 | 12.1 | -10.1 |
| L20 | C | 67.15 | 7.2 | 10.9 | 10.7 | -7.8 |
| L21 | N | 70.62 | 10.9 | 13.0 | 13.1 | 0.0 |
| L21 | N | 73.6 | 42.1 | 40.2 | 45.7 | 0.0 |
| L22 | B | 77.1 | 8.9 | 10.2 | 15.9 | 0.0 |
| L22 | B | 77.75 | 11.2 | 13.3 | 16.3 | 0.0 |
| L23 | C | 79.07 | 10.8 | 13.6 | 13.3 | 0.0 |
| L23 | C | 79.98 | 11.7 | 16.9 | 16.8 | 0.0 |
| L25 | C | 88.39 | 31.1 | 42.0 | 34.1 | 0.0 |
| L25 | C | 89.2 | 30.3 | 43.4 | 35.8 | 0.0 |

## Sound list
Time in s. Level before ducking: 0 dB = about as loud as a spoken line; beds: average level. [AI] = a generated sound of the shelf, all others are recordings. The music has no rows: its notes are in `sound/score.py`.

**1** (0.00-1.03, BARN)
- 0.00 | wind-grass-01 (to 13.8) | -21 dB | night wind in dry grass
- 0.00 | crickets-one-01 (to 5.4) | -34 dB | one cricket; it stops before the face comes
- 0.00 | wind-chimney-02, dull | -62 dB | a breath of room under everything, also under the silences
- 0.35 | bb-cloth-02 [AI] | -18 dB | his poncho; he pushes the key up to him
- 0.42 | lb/lantern | -21 dB | the big key, iron
- 0.55 | selkie/straw-2 | -20 dB | up on his toes

**1b** (1.03-2.10, BARN)

**2** (2.10-3.57, KEYF)
- 2.71 | hand-pat-03 | -21 dB | his hand closes on it
- 3.37 | lb/lantern-2 | -22 dB | Bruno takes the key

**3a** (3.57-4.90, SWING)
- 3.62 | door-heavy-01 | -10 dB | the heavy wing swings
- 3.79 | wind-whistle-01 | -17 dB | air pushed by the wing

**3w** (4.90-6.97, SWING)
- 5.11 | selkie/breath-in | -18 dB | the air is sucked in; then nothing for 0.2 s
- 5.63 | piano-string-hit-01 | 0 dB | THE FACE: the bass strings of a grand piano, hit
- 5.63 | golem-attic-thud-01 [AI] | 0 dB | the blow under it
- 5.63 | violin-scrape-01 | -9 dB | strings scraped until they scream
- 5.63 | lion-growl-02 | -1 dB | THE ROAR
- 5.63 | growl-dog-02 | -2 dB | a big dog snaps, slowed down
- 5.64 | cat-fight-02 | -6 dB | teeth in it
- 5.76 | dog-tug-01 | 0 dB | ITS THROAT, rising to the slam: a real big dog, slowed down
- 5.79 | lion-growl-02 | -7 dB | the depth under it
- 5.79 | selkie/beast-breath-1 | -9 dB | its breath, straight at us
- 5.86 | growl-dog-03 | -2 dB | a second throat
- 6.15 | nails-table-01 | -12 dB | three claws round the edge of the wing
- 6.20 | nails-table-01 | -12 dB | three claws round the edge of the wing
- 6.25 | nails-table-01 | -12 dB | three claws round the edge of the wing
- 6.81 | door-slam-hall-01 | 2 dB | SLAM: it cuts everything off dead
- 6.81 | door-slam-real-01 | 1 dB | SLAM, wood
- 6.81 | golem-attic-thud-01 [AI] | -5 dB | the weight of the wing
- 6.81 | door-slam-hall-01 | -2 dB | SLAM
- 6.81 | door-slam-real-01 | -3 dB | SLAM, wood
- 6.91 | selkie/salt-1 | -26 dB | dust
- 6.91 | selkie/salt-1 | -23 dB | dust
- 6.95 | lock-turn-01 | -16 dB | the key turns
- 6.95 | metal-scrape-01 | -32 dB | iron on iron under it

**3b** (6.97-8.07, LOCKB)
- 7.19 | lb/klack-1 + lock-turn-02 | -1 dB | KLACK, shot 3b: the upper bolt, shut
- 7.37 | lock-turn-01 | -16 dB | the key turns again
- 7.37 | metal-scrape-03 | -33 dB | iron on iron under it
- 7.67 | lb/klack-2 + lock-turn-02 | -1 dB | KLACK, shot 3b: the lower bolt, shut
- 7.81 | selkie/salt-2 | -22 dB | rust falls

**4a** (8.07-9.20, MAMAKEY)
- 8.32 | s2-string-02 [AI] | -18 dB | the cord goes over his head
- 8.70 | lb/lantern | -20 dB | the key falls on his chest

**4b** (9.20-10.53, MAMAC)

**4d** (10.53-11.53, BARN)
- 10.61 | bb-cloth-03 [AI] | -20 dB | her hand on the black band

**4c** (11.53-13.73, BRUNOC)
- 11.73 | hand-pat-02 | -21 dB | her hand on his cheek
- 12.77 | body-fall-03 | -4 dB | BUMP: somebody sits down against the door, inside
- 12.78 | selkie/planks-2 | -17 dB | the door gives a little
- 12.81 | lb/lock-tug | -12 dB | the lock hops
- 12.87 | breath-scared-02 | -16 dB | Mama
- 12.93 | selkie/salt-1 | -22 dB | dust
- 13.49 | lb/lantern-2 | -23 dB | his hand closes round the key
- 13.73 | wind-grass-01 (to 14.3) | -27 dB | 

**6a** (13.73-14.33, TWINB)
- 13.75 | selkie/straw-1 | -23 dB | straw under him
- 14.31 | wind-chimney-02 (to 17.1) | -30 dB | the warm room; wind far outside

**6b** (14.33-15.60, TWINH)
- 14.40 | s2-string-03 [AI] | -20 dB | the ribbon
- 14.43 | mp-rustle-01 [AI] | -15 dB | Mama pulls the blanket up

**6b2** (15.60-17.07, TWINH)
- 15.84 | iz-kiss-01 [AI] | -26 dB | a kiss

**7** (17.07-19.87, VIGIL)
- 17.07 | wind-grass-01 (to 17.5) | -22 dB | night; stops dead at 'Midnight'
- 17.07 | crickets-01 (to 17.5) | -30 dB | crickets, stop dead at 'Midnight'
- 17.07 | fire-crackle-02 (to 17.5) | -27 dB | the lantern beside Bruno hisses
- 17.07 | dog-pant-01 | -21 dB | a dog pants; it stops at 'Midnight'
- 17.25 | lb/rope-1 | -23 dB | a dog's rope

**8** (19.87-23.53, GAPB)
- 20.12 | wind-grass-01 (to 39.7) | -30 dB | the night comes back, thinner
- 20.17 | fire-crackle-02 (to 39.7) | -32 dB | the lantern hisses
- 20.17 | selkie/salt-1 | -15 dB | finger tips on dry earth
- 20.22 | selkie/tap-1 | -20 dB | a finger under the door
- 20.30 | selkie/salt-1 | -16 dB | finger tips on dry earth
- 20.47 | selkie/salt-1 | -17 dB | finger tips on dry earth
- 20.51 | gasp-03 | -20 dB | Bruno breathes in and holds it
- 20.52 | selkie/tap-1 | -20 dB | a finger under the door
- 20.58 | selkie/salt-1 | -18 dB | finger tips on dry earth
- 20.79 | selkie/salt-1 | -19 dB | finger tips on dry earth
- 20.84 | selkie/tap-1 | -20 dB | a finger under the door

**8b** (23.53-24.87, GAPB)
- 23.68 | hand-pat-02 | -23 dB | a small hand turns over
- 23.73 | selkie/salt-2 | -26 dB | 

**9a** (24.87-26.63, BEND)
- 24.92 | bb-cloth-04 [AI] | -18 dB | he bends down
- 25.14 | selkie/straw-2 | -23 dB | 
- 25.27 | lb/lantern-2 | -28 dB | the key at his neck

**9a2** (26.63-29.47, BEND)
- 29.37 | breath-scared-01 | -20 dB | his breath

**9a3** (29.47-30.90, BEND)

**9a4** (30.90-31.97, GAPB)
- 30.92 | selkie/salt-1 | -18 dB | the fingers pull back

**9b** (31.97-32.97, ARM)
- 32.05 | bb-cloth-02 [AI] | -9 dB | THE ARM shoots out
- 32.07 | selkie/salt-1 | -10 dB | grit flies
- 32.08 | thump-wood-01 | -9 dB | it hits the sill
- 32.23 | breath-scared-02 | -15 dB | Bruno
- 32.69 | run-gravel-01 | -12 dB | he jumps back

**10** (32.97-35.90, ARM)
- 33.57 | s2-string-03 [AI] | -15 dB | small fingers tear at the bow
- 33.89 | s2-string-01 [AI] | -16 dB | again
- 34.23 | cloth-tear-03 | -16 dB | the knot gives
- 34.78 | bb-cloth-03 [AI] | -19 dB | the ribbon falls
- 34.81 | selkie/salt-2 | -21 dB | into the dust
- 35.20 | hand-pat-01 | -23 dB | the bare wrist turns over

**11** (35.90-39.23, KEYCH)
- 36.00 | hand-pat-03 | -14 dB | the key against his chest
- 36.00 | lb/lantern | -21 dB | the key
- 36.02 | dog-whine-01 | -20 dB | a dog whines, very low, nearer and nearer
- 36.45 | steps-gravel-01 | -15 dB | a step back
- 38.05 | steps-gravel-02 | -18 dB | he turns

**12** (39.23-42.13, DOGS)
- 41.02 | lb/rope-2 | -13 dB | taut
- 41.12 | stick-snap-01 | -6 dB | A ROPE SNAPS
- 41.12 | cloth-tear-03 | -8 dB | its fibres
- 41.13 | lb/rope-2 | -13 dB | taut
- 41.23 | stick-snap-01 | -7 dB | A ROPE SNAPS
- 41.23 | cloth-tear-03 | -9 dB | its fibres
- 41.28 | run-dirt-01 | -8 dB | paws, past us and away
- 41.28 | run-dirt-01 | -9 dB | paws, past us and away
- 41.28 | run-dirt-01 | -10 dB | paws, past us and away
- 41.32 | dog-whine-04 | -14 dB | one yelps, running
- 42.11 | wind-chimney-02 (to 51.6) | -29 dB | the house; wind far outside

**13a** (42.13-44.50, FORE)
- 42.25 | s2-sheet-01 [AI] | -22 dB | she strokes his hand
- 42.99 | s2-sheet-05 [AI] | -23 dB | again
- 43.68 | s2-sheet-01 [AI] | -23 dB | again

**13b** (44.50-46.03, HOLD)
- 44.70 | bb-cloth-02 [AI] | -20 dB | the cuff goes back
- 45.22 | bb-breath-02 [AI] | -20 dB | her breath stops
- 46.03 | wind-chimney-02 (to 47.9) | -28 dB | a memory: the warm, dry straw; no night

**13c** (46.03-47.93, TWINB)
- 46.13 | selkie/straw-1 | -22 dB | straw, close and dry
- 46.53 | s2-string-02 [AI] | -20 dB | 13c: the ribbon goes from one hand to the other

**14a** (47.93-49.00, LOOKS)
- 48.03 | lb/bed-groan | -15 dB | behind her the blanket rises
- 48.05 | bone-crack-02 + joint-2, size 0.34 | -12 dB | JOINT: one knob
- 48.79 | bone-crack-01 + joint-5, size 0.42 | -9 dB | JOINT: two

**14b** (49.00-51.57, HOLD)
- 49.25 | bone-crack-01 + joint-1, size 0.05 | -6 dB | JOINT: a finger gets longer
- 49.35 | lb/bed-groan | -16 dB | the bed iron creaks as he grows
- 49.50 | bone-crack-02 + joint-2, size 0.14 | -6 dB | JOINT: a finger gets longer
- 49.69 | bone-crack-03 + joint-3, size 0.08 | -6 dB | JOINT: a finger gets longer
- 49.87 | whimper-woman-01 | -21 dB | Mama; she doesn't scream
- 49.94 | bone-crack-03 + joint-4, size 0.22 | -5 dB | JOINT: a finger gets longer
- 50.00 | cloth-tear-01 | -9 dB | the cuff tears
- 50.10 | bone-crack-01 + joint-5, size 0.30 | -4 dB | JOINT: a finger gets longer
- 50.32 | bone-crack-03 + joint-6, size 0.38 | -4 dB | JOINT: a finger gets longer
- 50.55 | bone-crack-03 + joint-4, size 0.16 | -9 dB | JOINT: a claw closes round her hand
- 50.58 | nails-table-03 | -18 dB | very carefully
- 50.79 | bone-crack-01 + joint-5, size 0.21 | -9 dB | JOINT: a claw closes round her hand
- 50.82 | nails-table-03 | -18 dB | very carefully
- 51.02 | bone-crack-03 + joint-6, size 0.26 | -9 dB | JOINT: a claw closes round her hand
- 51.05 | nails-table-03 | -18 dB | very carefully
- 51.15 | leather-rub-01 | -17 dB | it holds

**15** (51.57-54.57, RUN)
- 51.57 | wind-grass-01 (to 68.2) | -21 dB | the yard
- 51.67 | bone-crack-01 + joint-5, size 0.52 | -3 dB | JOINT: right arm
- 51.79 | nails-table-01 | -12 dB | three claws on the tiles
- 51.82 | nails-table-01 | -14 dB | three claws on the tiles
- 51.86 | nails-table-01 | -15 dB | three claws on the tiles
- 51.97 | bone-crack-02 + joint-2, size 0.40 | -4 dB | JOINT: left arm
- 52.07 | nails-table-01 | -12 dB | three claws on the tiles
- 52.10 | nails-table-01 | -14 dB | three claws on the tiles
- 52.12 | run-gravel-01 | -9 dB | Bruno runs in
- 52.14 | nails-table-01 | -15 dB | three claws on the tiles
- 52.20 | lb/bed-groan | -12 dB | the bed under it
- 52.25 | bone-crack-03 + joint-4, size 0.66 | -2 dB | JOINT: hip
- 52.47 | bone-crack-01 + joint-1, size 0.55 | -3 dB | JOINT: the other hip
- 52.72 | bone-crack-03 + joint-6, size 0.86 | -1 dB | JOINT: the back, up to the beams
- 52.80 | floorboards-01 | -8 dB | the beams take its back
- 53.07 | bone-crack-03 + joint-3, size 1.00 | 0 dB | JOINT: the head, last
- 53.12 | bb-cloth-02 [AI] | -12 dB | he takes her arm
- 53.32 | selkie/beast-breath-1 | -8 dB | its breath, for the first time

**16a** (54.57-56.97, OVER)
- 54.62 | selkie/beast-breath-2 | -10 dB | breath at her ear
- 54.69 | bb-breath-04 [AI] | -20 dB | hers
- 56.63 | hiss-mouth-02 | -17 dB | through its teeth

**16b** (56.97-59.37, GRIP)
- 57.27 | bone-crack-02 + joint-2, size 0.26 | -4 dB | JOINT: claw 1 opens
- 57.30 | nails-table-02 | -13 dB | it lets go
- 57.82 | bone-crack-03 + joint-4, size 0.32 | -4 dB | JOINT: claw 2 opens
- 57.85 | nails-table-02 | -13 dB | it lets go
- 58.04 | leather-rub-01 | -12 dB | the third one holds
- 58.47 | cloth-tear-02 | -1 dB | THE SLEEVE RIPS
- 58.49 | cloth-tear-01 | -5 dB | rips
- 58.63 | whimper-woman-01 | -12 dB | Mama is free
- 58.92 | bb-cloth-03 [AI] | -18 dB | the black band swings on the claw
- 59.27 | run-gravel-01 | -6 dB | they run
- 59.32 | barefoot-run-01 | -12 dB | she, barefoot

**17a** (59.37-60.60, YARD)
- 59.37 | wind-howl-02 (to 68.2) | -23 dB | a gust behind them
- 59.39 | breath-panic-01 | -16 dB | their breath
- 59.62 | branch-crack-01 | -3 dB | THE DOOR FRAME SPLITS
- 59.64 | wood-crack-01 | -6 dB | splinters
- 59.67 | selkie/planks-3 | -8 dB | planks and plaster
- 60.07 | branch-crack-02 | 0 dB | THE DOOR FRAME SPLITS
- 60.09 | wood-crack-01 | -4 dB | splinters
- 60.12 | selkie/planks-3 | -6 dB | planks and plaster

**17b** (60.60-62.43, YARD)
- 60.91 | ship-groan-01 | -3 dB | THE ONE LONG STEP: it creaks like a ship
- 61.05 | bone-crack-03 + joint-6, size 0.80 | -4 dB | JOINT: the shoulder
- 61.05 | wind-whistle-01 | -12 dB | air under it
- 61.37 | bone-crack-03 + joint-3, size 0.90 | -3 dB | JOINT: the knee
- 61.70 | body-fall-04 | 1 dB | THE GROUND
- 61.70 | golem-attic-thud-01 [AI] | -2 dB | the ground, deep
- 61.72 | stone-crush-01 | -9 dB | gravel jumps
- 62.43 | fire-crackle-02 (to 68.2) | -30 dB | the lantern at the barn door

**18** (62.43-63.20, KEYMISS)
- 62.48 | keys-jingle-02 | -18 dB | the key, straight to the lock
- 62.68 | selkie/beast-breath-1 | -9 dB | it comes closer
- 62.73 | lb/lock-tug | -4 dB | the key goes in
- 63.00 | lock-turn-01 | -12 dB | the key turns
- 63.00 | metal-scrape-01 | -28 dB | iron on iron under it

**18b** (63.20-64.23, LOCKB)
- 63.44 | lb/klack-1 + lock-turn-02 (opening) | -1 dB | KLACK, shot 18b: the upper bolt, back
- 63.99 | selkie/beast-breath-1 | -7 dB | it comes closer
- 64.00 | bone-crack-03 + joint-6, size 0.75 | -6 dB | JOINT: a step
- 64.04 | lock-turn-01 | -12 dB | the lower one still holds: the iron grinds, his hand shakes
- 64.04 | metal-scrape-03 | -28 dB | iron on iron under it
- 64.09 | keys-jingle-02 | -20 dB | his hand shakes

**18c** (64.23-66.60, KEYMISS)
- 64.24 | lb/lock-tug | -9 dB | it doesn't give
- 64.68 | lion-growl-01 | -5 dB | and its throat, right over him
- 64.95 | bone-crack-03 + joint-3, size 0.85 | -4 dB | JOINT: a step, close
- 64.96 | lock-turn-01 | -10 dB | the lower one still holds: the iron grinds, his hand shakes
- 64.96 | metal-scrape-03 | -27 dB | iron on iron under it
- 65.01 | keys-jingle-02 | -20 dB | his hand shakes
- 65.01 | selkie/beast-breath-1 | -4 dB | it comes closer
- 65.16 | lb/lock-tug | -8 dB | it doesn't give
- 65.76 | lock-turn-01 | -9 dB | once more, with all his weight
- 65.76 | metal-scrape-03 | -26 dB | iron on iron under it
- 66.20 | lb/klack-2 + lock-turn-02 (opening) | -1 dB | KLACK, shot 18c: the lower bolt, back
- 66.50 | door-heavy-01 | -8 dB | the wing flies open

**19a** (66.60-68.37, FALLIN)
- 66.70 | body-fall-01 | -8 dB | they fall in
- 66.74 | selkie/straw-2 | -12 dB | straw
- 67.63 | door-heavy-01 | -7 dB | Bruno hangs on the door
- 68.25 | door-slam-hall-01 | 1 dB | SHUT
- 68.25 | door-slam-real-01 | 1 dB | SHUT

**19b** (68.37-70.43, LOCKIN)
- 68.77 | lb/klack-1 + lock-turn-02 | -1 dB | KLACK, shot 19b: the upper bolt, shut
- 69.22 | lb/klack-2 + lock-turn-02 | -1 dB | KLACK, shot 19b: the lower bolt, shut
- 69.37 | fire-crackle-02 (to 70.9) | -28 dB | outside, behind the wood: it KEEPS burning, and goes away
- 69.38 | lb/lantern | -10 dB | tin on the ground
- 69.42 | glass-tap-nail-01, through the door | -9 dB | outside: the lantern tips, its glass clinks, whole
- 69.59 | glass-tap-nail-01, through the door | -13 dB | and again
- 69.60 | lb/lantern-2 | -15 dB | it rolls and lies still; it KEEPS burning
- 69.77 | rock-scrape-01 + metal-scrape-02/03 + lb/lantern | -6 dB | SOMETHING DRAGS THE LANTERN AWAY: tin over the ground, two slow pulls, the second one further off
- 69.79 | lb/lantern-2 | -29 dB | its tin
- 69.81 | hinge-squeal-01 | -22 dB | its wire: the same squeak as in 21 and 23c

**20a** (70.43-73.47, GAPIN)
- 70.55 | nails-table-01 | -9 dB | three claws come in under the door
- 70.62 | nails-table-02 | -9 dB | three claws come in under the door
- 70.63 | rock-scrape-01 | -16 dB | nails on the sill
- 70.69 | nails-table-03 | -9 dB | three claws come in under the door
- 70.74 | mp-scratch-01 [AI] | -20 dB | scratching at the wood, for hours
- 70.95 | selkie/straw-2 | -12 dB | THE CLAWS feel through the straw, left to right
- 71.08 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 71.08 | breath-scared-02 | -20 dB | three people breathe
- 71.18 | nails-table-02 | -16 dB | a nail on a stone
- 71.37 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 71.45 | selkie/straw-2 | -11 dB | THE CLAWS feel through the straw, left to right
- 71.55 | nails-table-01 | -16 dB | a nail on a stone
- 71.74 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 71.81 | breath-scared-02 | -21 dB | they breathe
- 71.82 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 71.92 | nails-table-03 | -16 dB | a nail on a stone
- 72.10 | selkie/straw-2 | -12 dB | THE CLAWS feel through the straw, left to right
- 72.18 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 72.28 | nails-table-02 | -16 dB | a nail on a stone
- 72.28 | s2-scared-01 [AI] | -21 dB | Mateo
- 72.40 | selkie/straw-1 | -18 dB | three pairs of feet pull back
- 72.42 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 72.72 | rock-scrape-01 | -13 dB | they slide out, over the wood
- 72.75 | rock-scrape-01 | -15 dB | they slide out, over the wood
- 72.77 | selkie/straw-1 | -15 dB | straw goes with them
- 72.78 | rock-scrape-01 | -17 dB | they slide out, over the wood

**20b** (73.47-75.50, HUDDLE)

**21a** (75.50-76.63, GAPIN)
- 75.51 | breath-scared-01 | -22 dB | Bruno breathes again
- 75.85 | fire-crackle-02 (to 85.2) | -35 dB | the SAME lantern hiss, very low, under the 'morning'
- 75.99 | lb/lantern-2 | -35 dB | its tin
- 76.01 | hinge-squeal-01 | -29 dB | barely there: the light hangs on a wire
- 76.25 | selkie/straw-1 | -24 dB | a toe in the light
- 76.47 | lb/birds-plata | -20 dB | ONE bird (hornero, Buenos Aires Province)

**21b** (76.63-78.77, HUDDLE)
- 78.01 | sigh-man-02 | -21 dB | Bruno lets go of his breath
- 78.08 | bb-cloth-03 [AI] | -21 dB | his head on her shoulder
- 78.27 | lb/birds-plata | -21 dB | ONE bird (hornero, Buenos Aires Province)
- 78.36 | lb/lantern-2 | -35 dB | its tin
- 78.38 | hinge-squeal-01 | -29 dB | barely there, again

**22a** (78.77-81.00, HUDDLE)
- 79.53 | lb/birds-plata | -24 dB | ONE bird (hornero, Buenos Aires Province)
- 79.59 | sob-woman-01 | -20 dB | Mama laughs and cries

**22a2** (81.00-82.53, HUDDLE)
- 81.98 | s2-skirt-04 [AI] | -20 dB | she gets up
- 82.16 | sob-woman-01 | -21 dB | laughs and cries

**22b** (82.53-84.23, LOCKIN)
- 82.63 | lb/lantern | -21 dB | her hand on the key
- 83.00 | lock-turn-01 | -14 dB | the key turns
- 83.00 | metal-scrape-01 | -30 dB | iron on iron under it
- 83.48 | lb/klack-1 + lock-turn-02 (opening) | -1 dB | KLACK, shot 22b: the upper bolt, back

**23a** (84.23-85.20, CRACK)
- 84.28 | bb-cloth-02 [AI] | -21 dB | Mateo at the crack

**23b** (85.20-86.33, MOON)
- 85.20 | wind-grass-01 (to 87.9) | -29 dB | the night outside, nothing else
- 85.75 | dog-bark-far-01 | -28 dB | one dog, very far

**23d** (86.33-87.70, CRACK)
- 86.41 | breath-scared-02 | -14 dB | 23d: Mateo draws breath to shout; it is cut off
- 86.49 | selkie/planks-2 | -23 dB | the broken board gives
- 86.73 | bb-cloth-03 [AI] | -18 dB | the claws close, softly
- 87.69 | fire-crackle-02 (to 91.5) | -32 dB | the lantern, very near

**23c** (87.70-90.07, LANT)
- 87.71 | lb/lantern-2 | -27 dB | its tin
- 87.73 | hinge-squeal-01 | -21 dB | no hit: only the lantern's wire
- 87.92 | selkie/breath-in | -18 dB | a breath in, very near, before it speaks
- 88.89 | lb/lantern-2 | -34 dB | its tin
- 88.91 | hinge-squeal-01 | -28 dB | the lantern's wire, tiny

**24** (90.07-92.37, LASTK)
- 90.30 | lock-turn-01 | -18 dB | HER HAND BEGINS TO TURN: the lower bolt's key, slower
- 90.37 | metal-scrape-03 | -32 dB | iron on iron under it
- 90.79 | metal-scrape-01 | -30 dB | it goes on
- 91.47 | blow-out-03 | -15 dB | a small puff: the light is out
