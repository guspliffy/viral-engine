# Lock it twice: the sound mix (`lock-mix.py` -> `out/l2/mix.wav`, 25 Dec 2026, story v4)

48 kHz stereo, 92.1 s (= timing.json `end`). **-14.0 LUFS, true peak -1.9 dBTP.** Tightest line: L18, 4.7 dB (its smallest number in the table).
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
| 3w before the face, under the voice | 5.41 | 5.62 | -66.6 |
| 9a4 before the arm | 35.43 | 35.62 | -73.2 |
| 7 after 'Midnight.' | 21.15 | 23.74 | -60.0 |
| 12 before the ropes snap | 43.38 | 44.64 | -62.2 |
| 20 after 'Then it stopped.' | 75.92 | 77.01 | -63.0 |
| 22b where the second KLACK belongs | 85.44 | 85.75 | -49.8 |
| 24 after the light | 91.48 | 91.6 | -61.8 |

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
| L05 | M | 12.88 | 17.7 | 20.3 | 19.8 | 0.0 |
| L06 | N | 14.0 | 12.3 | 15.4 | 18.6 | 0.0 |
| L07 | N | 16.33 | 11.5 | 13.6 | 16.2 | 0.0 |
| L07 | N | 17.29 | 17.9 | 19.3 | 21.6 | 0.0 |
| L07 | N | 19.84 | 18.9 | 20.3 | 21.8 | 0.0 |
| L08 | N | 21.13 | 36.8 | 35.6 | 35.7 | 0.0 |
| L09 | C | 24.23 | 22.3 | 25.0 | 21.3 | 0.0 |
| L09 | C | 25.65 | 14.9 | 13.7 | 12.9 | 0.0 |
| L09 | C | 27.23 | 19.8 | 19.4 | 14.1 | 0.0 |
| L10 | C | 28.73 | 19.6 | 23.0 | 21.6 | 0.0 |
| L10 | C | 29.92 | 17.5 | 20.3 | 17.8 | 0.0 |
| L10 | C | 31.17 | 15.9 | 18.8 | 16.7 | 0.0 |
| L11 | B | 33.31 | 17.6 | 19.3 | 15.1 | 0.0 |
| L11 | B | 34.59 | 14.1 | 15.4 | 12.2 | 0.0 |
| L12 | C | 36.73 | 13.2 | 15.3 | 13.3 | -1.8 |
| L12 | C | 37.8 | 13.8 | 16.9 | 17.2 | 0.0 |
| L13 | B | 39.97 | 13.9 | 15.5 | 13.5 | 0.0 |
| L14 | C | 41.53 | 11.8 | 14.5 | 12.2 | 0.0 |
| L14 | C | 42.63 | 10.7 | 14.4 | 15.5 | 0.0 |
| L15 | C | 46.1 | 15.4 | 17.9 | 24.3 | 0.0 |
| L15 | C | 47.02 | 12.8 | 13.3 | 17.8 | 0.0 |
| L16 | M | 49.78 | 21.1 | 24.2 | 25.5 | 0.0 |
| L17 | M | 56.54 | 9.8 | 13.1 | 14.1 | 0.0 |
| L18 | N | 61.25 | 9.0 | 11.4 | 6.8 | -11.1 |
| L18 | N | 64.14 | 6.1 | 8.1 | 4.7 | -12.6 |
| L19 | C | 66.04 | 9.8 | 14.5 | 10.4 | -11.3 |
| L19 | C | 66.87 | 9.8 | 13.0 | 12.1 | -10.1 |
| L20 | C | 68.68 | 7.2 | 10.9 | 10.7 | -7.8 |
| L21 | N | 72.15 | 11.3 | 14.7 | 13.5 | 0.0 |
| L21 | N | 75.13 | 46.9 | 46.4 | 51.9 | 0.0 |
| L22 | B | 78.63 | 8.1 | 9.4 | 15.6 | 0.0 |
| L22 | B | 79.28 | 11.3 | 13.7 | 16.4 | 0.0 |
| L23 | C | 80.6 | 11.5 | 13.1 | 13.7 | 0.0 |
| L23 | C | 81.51 | 11.4 | 15.4 | 16.8 | 0.0 |
| L25 | C | 88.72 | 32.1 | 43.4 | 36.4 | 0.0 |
| L25 | C | 89.53 | 30.4 | 43.2 | 35.6 | 0.0 |

## Sound list
Time in s. Level before ducking: 0 dB = about as loud as a spoken line; beds: average level. [AI] = a generated sound of the shelf, all others are recordings. The music has no rows: its notes are in `sound/score.py`.

**1** (0.00-1.03, BARN)
- 0.00 | wind-grass-01 (to 13.9) | -21 dB | night wind in dry grass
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

**4c** (11.53-13.87, BRUNOC)
- 11.73 | hand-pat-02 | -21 dB | her hand on his cheek
- 12.77 | body-fall-03 | -4 dB | BUMP: somebody sits down against the door, inside
- 12.78 | selkie/planks-2 | -17 dB | the door gives a little
- 12.81 | lb/lock-tug | -12 dB | the lock hops
- 12.87 | breath-scared-02 | -16 dB | Mama
- 12.93 | selkie/salt-1 | -22 dB | dust
- 13.49 | lb/lantern-2 | -23 dB | his hand closes round the key
- 13.82 | wind-howl-01 (to 16.3) | -22 dB | the wind in the empty room

**5** (13.87-16.20, GLIDE)
- 13.89 | lb/bed-groan | -20 dB | an empty bed ticks in the draught
- 14.22 | cloth-flap-01 | -23 dB | black bands move
- 14.39 | selkie/bed-creak | -20 dB | an empty bed ticks in the draught
- 14.90 | lb/bed-groan | -20 dB | an empty bed ticks in the draught
- 15.41 | selkie/bed-creak | -20 dB | an empty bed ticks in the draught
- 15.92 | lb/bed-groan | -20 dB | an empty bed ticks in the draught

**6a** (16.20-17.23, TWINB)
- 16.20 | wind-grass-01 (to 17.2) | -27 dB | 
- 16.22 | selkie/straw-1 | -23 dB | straw under him
- 16.87 | s2-string-03 [AI] | -20 dB | the ribbon
- 17.21 | wind-chimney-02 (to 20.7) | -30 dB | the warm room; wind far outside

**6b** (17.23-19.73, TWINH)
- 17.33 | mp-rustle-01 [AI] | -15 dB | Mama pulls the blanket up

**6b2** (19.73-20.67, TWINH)
- 19.97 | iz-kiss-01 [AI] | -26 dB | a kiss

**7** (20.67-23.47, VIGIL)
- 20.67 | wind-grass-01 (to 21.1) | -22 dB | night; stops dead at 'Midnight'
- 20.67 | crickets-01 (to 21.1) | -30 dB | crickets, stop dead at 'Midnight'
- 20.67 | fire-crackle-02 (to 21.1) | -27 dB | the lantern beside Bruno hisses
- 20.67 | dog-pant-01 | -21 dB | a dog pants; it stops at 'Midnight'
- 20.85 | lb/rope-1 | -23 dB | a dog's rope

**8** (23.47-27.17, GAPB)
- 23.72 | wind-grass-01 (to 43.3) | -30 dB | the night comes back, thinner
- 23.77 | fire-crackle-02 (to 43.3) | -32 dB | the lantern hisses
- 23.77 | selkie/salt-1 | -15 dB | finger tips on dry earth
- 23.82 | selkie/tap-1 | -20 dB | a finger under the door
- 23.90 | selkie/salt-1 | -16 dB | finger tips on dry earth
- 24.07 | selkie/salt-1 | -17 dB | finger tips on dry earth
- 24.11 | gasp-03 | -20 dB | Bruno breathes in and holds it
- 24.12 | selkie/tap-1 | -20 dB | a finger under the door
- 24.18 | selkie/salt-1 | -18 dB | finger tips on dry earth
- 24.39 | selkie/salt-1 | -19 dB | finger tips on dry earth
- 24.44 | selkie/tap-1 | -20 dB | a finger under the door

**8b** (27.17-28.47, GAPB)
- 27.32 | hand-pat-02 | -23 dB | a small hand turns over
- 27.37 | selkie/salt-2 | -26 dB | 

**9a** (28.47-30.27, BEND)
- 28.52 | bb-cloth-04 [AI] | -18 dB | he bends down
- 28.74 | selkie/straw-2 | -23 dB | 
- 28.87 | lb/lantern-2 | -28 dB | the key at his neck

**9s** (30.27-31.10, TWINB)
- 30.27 | wind-chimney-02 (to 31.1) | -28 dB | a memory: the warm, dry straw; no night
- 30.37 | selkie/straw-1 | -22 dB | straw, close and dry

**9a2** (31.10-33.10, BEND)
- 33.00 | breath-scared-01 | -20 dB | his breath

**9a3** (33.10-34.53, BEND)

**9a4** (34.53-35.57, GAPB)
- 34.55 | selkie/salt-1 | -18 dB | the fingers pull back

**9b** (35.57-36.60, ARM)
- 35.65 | bb-cloth-02 [AI] | -9 dB | THE ARM shoots out
- 35.67 | selkie/salt-1 | -10 dB | grit flies
- 35.68 | thump-wood-01 | -9 dB | it hits the sill
- 35.83 | breath-scared-02 | -15 dB | Bruno
- 36.29 | run-gravel-01 | -12 dB | he jumps back

**10m** (36.60-37.57, TWINB)
- 36.60 | wind-chimney-02 (to 37.6) | -28 dB | a memory: the warm, dry straw; no night
- 36.70 | selkie/straw-1 | -22 dB | straw, close and dry
- 36.75 | s2-string-02 [AI] | -20 dB | 10m: the ribbon goes from one hand to the other

**10** (37.57-39.53, ARM)
- 37.67 | s2-string-03 [AI] | -15 dB | small fingers tear at the bow
- 37.99 | s2-string-01 [AI] | -16 dB | again
- 38.12 | cloth-tear-03 | -16 dB | the knot gives
- 38.62 | bb-cloth-03 [AI] | -19 dB | the ribbon falls
- 38.65 | selkie/salt-2 | -21 dB | into the dust
- 39.04 | hand-pat-01 | -23 dB | the bare wrist turns over

**11** (39.53-42.83, KEYCH)
- 39.63 | hand-pat-03 | -14 dB | the key against his chest
- 39.63 | lb/lantern | -21 dB | the key
- 39.65 | dog-whine-01 | -20 dB | a dog whines, very low, nearer and nearer
- 40.08 | steps-gravel-01 | -15 dB | a step back
- 41.68 | steps-gravel-02 | -18 dB | he turns

**12** (42.83-45.73, DOGS)
- 44.65 | lb/rope-2 | -13 dB | taut
- 44.75 | stick-snap-01 | -6 dB | A ROPE SNAPS
- 44.75 | cloth-tear-03 | -8 dB | its fibres
- 44.77 | lb/rope-2 | -13 dB | taut
- 44.87 | stick-snap-01 | -7 dB | A ROPE SNAPS
- 44.87 | cloth-tear-03 | -9 dB | its fibres
- 44.91 | run-dirt-01 | -8 dB | paws, past us and away
- 44.91 | run-dirt-01 | -9 dB | paws, past us and away
- 44.91 | run-dirt-01 | -10 dB | paws, past us and away
- 44.95 | dog-whine-04 | -14 dB | one yelps, running
- 45.71 | wind-chimney-02 (to 53.1) | -29 dB | the house; wind far outside

**13a** (45.73-48.13, FORE)
- 45.85 | s2-sheet-01 [AI] | -22 dB | she strokes his hand
- 46.59 | s2-sheet-05 [AI] | -23 dB | again
- 47.28 | s2-sheet-01 [AI] | -23 dB | again

**13b** (48.13-49.47, HOLD)
- 48.33 | bb-cloth-02 [AI] | -20 dB | the cuff goes back
- 48.85 | bb-breath-02 [AI] | -20 dB | her breath stops

**14a** (49.47-50.53, LOOKS)
- 49.57 | lb/bed-groan | -15 dB | behind her the blanket rises
- 49.59 | bone-crack-02 + joint-2, size 0.34 | -12 dB | JOINT: one knob
- 50.33 | bone-crack-01 + joint-5, size 0.42 | -9 dB | JOINT: two

**14b** (50.53-53.10, HOLD)
- 50.78 | bone-crack-01 + joint-1, size 0.05 | -6 dB | JOINT: a finger gets longer
- 50.88 | lb/bed-groan | -16 dB | the bed iron creaks as he grows
- 51.03 | bone-crack-02 + joint-2, size 0.14 | -6 dB | JOINT: a finger gets longer
- 51.22 | bone-crack-03 + joint-3, size 0.08 | -6 dB | JOINT: a finger gets longer
- 51.40 | whimper-woman-01 | -21 dB | Mama; she doesn't scream
- 51.47 | bone-crack-03 + joint-4, size 0.22 | -5 dB | JOINT: a finger gets longer
- 51.53 | cloth-tear-01 | -9 dB | the cuff tears
- 51.63 | bone-crack-01 + joint-5, size 0.30 | -4 dB | JOINT: a finger gets longer
- 51.86 | bone-crack-03 + joint-6, size 0.38 | -4 dB | JOINT: a finger gets longer
- 52.08 | bone-crack-03 + joint-4, size 0.16 | -9 dB | JOINT: a claw closes round her hand
- 52.11 | nails-table-03 | -18 dB | very carefully
- 52.32 | bone-crack-01 + joint-5, size 0.21 | -9 dB | JOINT: a claw closes round her hand
- 52.35 | nails-table-03 | -18 dB | very carefully
- 52.55 | bone-crack-03 + joint-6, size 0.26 | -9 dB | JOINT: a claw closes round her hand
- 52.58 | nails-table-03 | -18 dB | very carefully
- 52.68 | leather-rub-01 | -17 dB | it holds

**15** (53.10-56.10, RUN)
- 53.10 | wind-grass-01 (to 69.8) | -21 dB | the yard
- 53.20 | bone-crack-01 + joint-5, size 0.52 | -3 dB | JOINT: right arm
- 53.32 | nails-table-01 | -12 dB | three claws on the tiles
- 53.35 | nails-table-01 | -14 dB | three claws on the tiles
- 53.40 | nails-table-01 | -15 dB | three claws on the tiles
- 53.50 | bone-crack-02 + joint-2, size 0.40 | -4 dB | JOINT: left arm
- 53.60 | nails-table-01 | -12 dB | three claws on the tiles
- 53.63 | nails-table-01 | -14 dB | three claws on the tiles
- 53.65 | run-gravel-01 | -9 dB | Bruno runs in
- 53.68 | nails-table-01 | -15 dB | three claws on the tiles
- 53.73 | lb/bed-groan | -12 dB | the bed under it
- 53.78 | bone-crack-03 + joint-4, size 0.66 | -2 dB | JOINT: hip
- 54.00 | bone-crack-01 + joint-1, size 0.55 | -3 dB | JOINT: the other hip
- 54.25 | bone-crack-03 + joint-6, size 0.86 | -1 dB | JOINT: the back, up to the beams
- 54.33 | floorboards-01 | -8 dB | the beams take its back
- 54.60 | bone-crack-03 + joint-3, size 1.00 | 0 dB | JOINT: the head, last
- 54.65 | bb-cloth-02 [AI] | -12 dB | he takes her arm
- 54.85 | selkie/beast-breath-1 | -8 dB | its breath, for the first time

**16a** (56.10-58.50, OVER)
- 56.15 | selkie/beast-breath-2 | -10 dB | breath at her ear
- 56.22 | bb-breath-04 [AI] | -20 dB | hers
- 58.16 | hiss-mouth-02 | -17 dB | through its teeth

**16b** (58.50-60.90, GRIP)
- 58.80 | bone-crack-02 + joint-2, size 0.26 | -4 dB | JOINT: claw 1 opens
- 58.83 | nails-table-02 | -13 dB | it lets go
- 59.35 | bone-crack-03 + joint-4, size 0.32 | -4 dB | JOINT: claw 2 opens
- 59.38 | nails-table-02 | -13 dB | it lets go
- 59.57 | leather-rub-01 | -12 dB | the third one holds
- 60.00 | cloth-tear-02 | -1 dB | THE SLEEVE RIPS
- 60.02 | cloth-tear-01 | -5 dB | rips
- 60.16 | whimper-woman-01 | -12 dB | Mama is free
- 60.45 | bb-cloth-03 [AI] | -18 dB | the black band swings on the claw
- 60.80 | run-gravel-01 | -6 dB | they run
- 60.85 | barefoot-run-01 | -12 dB | she, barefoot

**17a** (60.90-62.13, YARD)
- 60.90 | wind-howl-02 (to 69.8) | -23 dB | a gust behind them
- 60.92 | breath-panic-01 | -16 dB | their breath
- 61.15 | branch-crack-01 | -3 dB | THE DOOR FRAME SPLITS
- 61.17 | wood-crack-01 | -6 dB | splinters
- 61.20 | selkie/planks-3 | -8 dB | planks and plaster
- 61.60 | branch-crack-02 | 0 dB | THE DOOR FRAME SPLITS
- 61.62 | wood-crack-01 | -4 dB | splinters
- 61.65 | selkie/planks-3 | -6 dB | planks and plaster

**17b** (62.13-63.97, YARD)
- 62.44 | ship-groan-01 | -3 dB | THE ONE LONG STEP: it creaks like a ship
- 62.58 | bone-crack-03 + joint-6, size 0.80 | -4 dB | JOINT: the shoulder
- 62.58 | wind-whistle-01 | -12 dB | air under it
- 62.90 | bone-crack-03 + joint-3, size 0.90 | -3 dB | JOINT: the knee
- 63.23 | body-fall-04 | 1 dB | THE GROUND
- 63.23 | golem-attic-thud-01 [AI] | -2 dB | the ground, deep
- 63.25 | stone-crush-01 | -9 dB | gravel jumps

**18** (63.97-64.73, KEYMISS)
- 63.97 | fire-crackle-02 (to 69.8) | -30 dB | the lantern at the barn door
- 64.02 | keys-jingle-02 | -18 dB | the key, straight to the lock
- 64.22 | selkie/beast-breath-1 | -9 dB | it comes closer
- 64.27 | lb/lock-tug | -4 dB | the key goes in
- 64.53 | lock-turn-01 | -12 dB | the key turns
- 64.53 | metal-scrape-01 | -28 dB | iron on iron under it

**18b** (64.73-65.77, LOCKB)
- 64.97 | lb/klack-1 + lock-turn-02 (opening) | -1 dB | KLACK, shot 18b: the upper bolt, back
- 65.52 | selkie/beast-breath-1 | -7 dB | it comes closer
- 65.53 | bone-crack-03 + joint-6, size 0.75 | -6 dB | JOINT: a step
- 65.57 | lock-turn-01 | -12 dB | the lower one still holds: the iron grinds, his hand shakes
- 65.57 | metal-scrape-03 | -28 dB | iron on iron under it
- 65.62 | keys-jingle-02 | -20 dB | his hand shakes

**18c** (65.77-68.13, KEYMISS)
- 65.77 | lb/lock-tug | -9 dB | it doesn't give
- 66.22 | lion-growl-01 | -5 dB | and its throat, right over him
- 66.49 | lock-turn-01 | -10 dB | the lower one still holds: the iron grinds, his hand shakes
- 66.49 | metal-scrape-03 | -27 dB | iron on iron under it
- 66.49 | bone-crack-03 + joint-3, size 0.85 | -4 dB | JOINT: a step, close
- 66.54 | keys-jingle-02 | -20 dB | his hand shakes
- 66.55 | selkie/beast-breath-1 | -4 dB | it comes closer
- 66.69 | lb/lock-tug | -8 dB | it doesn't give
- 67.29 | lock-turn-01 | -9 dB | once more, with all his weight
- 67.29 | metal-scrape-03 | -26 dB | iron on iron under it
- 67.73 | lb/klack-2 + lock-turn-02 (opening) | -1 dB | KLACK, shot 18c: the lower bolt, back
- 68.03 | door-heavy-01 | -8 dB | the wing flies open

**19a** (68.13-69.90, FALLIN)
- 68.23 | body-fall-01 | -8 dB | they fall in
- 68.27 | selkie/straw-2 | -12 dB | straw
- 69.16 | door-heavy-01 | -7 dB | Bruno hangs on the door
- 69.78 | door-slam-hall-01 | 1 dB | SHUT
- 69.78 | door-slam-real-01 | 1 dB | SHUT

**19b** (69.90-71.93, LOCKIN)
- 70.30 | lb/klack-1 + lock-turn-02 | -1 dB | KLACK, shot 19b: the upper bolt, shut
- 70.75 | lb/klack-2 + lock-turn-02 | -1 dB | KLACK, shot 19b: the lower bolt, shut
- 70.90 | fire-crackle-02 (to 72.5) | -28 dB | outside, behind the wood: it KEEPS burning, and goes away
- 70.91 | lb/lantern | -10 dB | tin on the ground
- 70.95 | glass-tap-nail-01, through the door | -9 dB | outside: the lantern tips, its glass clinks, whole
- 71.12 | glass-tap-nail-01, through the door | -13 dB | and again
- 71.13 | lb/lantern-2 | -15 dB | it rolls and lies still; it KEEPS burning
- 71.30 | rock-scrape-01 + metal-scrape-02/03 + lb/lantern | -6 dB | SOMETHING DRAGS THE LANTERN AWAY: tin over the ground, two slow pulls, the second one further off
- 71.32 | lb/lantern-2 | -29 dB | its tin
- 71.34 | hinge-squeal-01 | -22 dB | its wire: the same squeak as in 21 and 23c

**20a** (71.93-75.00, GAPIN)
- 72.05 | nails-table-01 | -9 dB | three claws come in under the door
- 72.12 | nails-table-02 | -9 dB | three claws come in under the door
- 72.13 | rock-scrape-01 | -16 dB | nails on the sill
- 72.19 | nails-table-03 | -9 dB | three claws come in under the door
- 72.27 | mp-scratch-01 [AI] | -20 dB | scratching at the wood, for hours
- 72.45 | selkie/straw-2 | -12 dB | THE CLAWS feel through the straw, left to right
- 72.58 | breath-scared-02 | -20 dB | three people breathe
- 72.59 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 72.69 | nails-table-02 | -16 dB | a nail on a stone
- 72.88 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 72.96 | selkie/straw-2 | -11 dB | THE CLAWS feel through the straw, left to right
- 73.06 | nails-table-01 | -16 dB | a nail on a stone
- 73.25 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 73.31 | breath-scared-02 | -21 dB | they breathe
- 73.34 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 73.44 | nails-table-03 | -16 dB | a nail on a stone
- 73.63 | selkie/straw-2 | -12 dB | THE CLAWS feel through the straw, left to right
- 73.71 | selkie/straw-1 | -11 dB | THE CLAWS feel through the straw, left to right
- 73.78 | s2-scared-01 [AI] | -21 dB | Mateo
- 73.81 | nails-table-02 | -16 dB | a nail on a stone
- 73.93 | selkie/straw-1 | -18 dB | three pairs of feet pull back
- 73.95 | selkie/straw-1 | -12 dB | THE CLAWS feel through the straw, left to right
- 74.25 | rock-scrape-01 | -13 dB | they slide out, over the wood
- 74.28 | rock-scrape-01 | -15 dB | they slide out, over the wood
- 74.30 | selkie/straw-1 | -15 dB | straw goes with them
- 74.31 | rock-scrape-01 | -17 dB | they slide out, over the wood

**20b** (75.00-77.03, HUDDLE)

**21a** (77.03-78.17, GAPIN)
- 77.04 | breath-scared-01 | -22 dB | Bruno breathes again
- 77.38 | fire-crackle-02 (to 86.7) | -35 dB | the SAME lantern hiss, very low, under the 'morning'
- 77.52 | lb/lantern-2 | -35 dB | its tin
- 77.54 | hinge-squeal-01 | -29 dB | barely there: the light hangs on a wire
- 77.78 | selkie/straw-1 | -24 dB | a toe in the light
- 78.00 | lb/birds-plata | -20 dB | ONE bird (hornero, Buenos Aires Province)

**21b** (78.17-80.30, HUDDLE)
- 79.54 | sigh-man-02 | -21 dB | Bruno lets go of his breath
- 79.61 | bb-cloth-03 [AI] | -21 dB | his head on her shoulder
- 79.80 | lb/birds-plata | -21 dB | ONE bird (hornero, Buenos Aires Province)
- 79.89 | lb/lantern-2 | -35 dB | its tin
- 79.91 | hinge-squeal-01 | -29 dB | barely there, again

**22a** (80.30-82.53, HUDDLE)
- 81.06 | lb/birds-plata | -24 dB | ONE bird (hornero, Buenos Aires Province)
- 81.12 | sob-woman-01 | -20 dB | Mama laughs and cries

**22a2** (82.53-84.07, HUDDLE)
- 83.51 | s2-skirt-04 [AI] | -20 dB | she gets up
- 83.69 | sob-woman-01 | -21 dB | laughs and cries

**22b** (84.07-85.77, LOCKIN)
- 84.17 | lb/lantern | -21 dB | her hand on the key
- 84.54 | lock-turn-01 | -14 dB | the key turns
- 84.54 | metal-scrape-01 | -30 dB | iron on iron under it
- 85.02 | lb/klack-1 + lock-turn-02 (opening) | -1 dB | KLACK, shot 22b: the upper bolt, back

**23a** (85.77-86.70, CRACK)
- 85.82 | bb-cloth-02 [AI] | -21 dB | Mateo at the crack

**23b** (86.70-88.00, MOON)
- 86.70 | wind-grass-01 (to 88.2) | -29 dB | the night outside, nothing else
- 87.25 | dog-bark-far-01 | -28 dB | one dog, very far
- 87.99 | fire-crackle-02 (to 91.2) | -32 dB | the lantern, very near

**23c** (88.00-89.73, LANT)
- 88.01 | lb/lantern-2 | -27 dB | its tin
- 88.03 | hinge-squeal-01 | -21 dB | no hit: only the lantern's wire
- 88.22 | selkie/breath-in | -18 dB | a breath in, very near, before it speaks
- 89.22 | lb/lantern-2 | -34 dB | its tin
- 89.24 | hinge-squeal-01 | -28 dB | the lantern's wire, tiny

**24** (89.73-92.10, LASTK)
- 90.27 | lock-turn-01 | -18 dB | HER HAND BEGINS TO TURN: the lower bolt's key, slower
- 90.34 | metal-scrape-03 | -32 dB | iron on iron under it
- 90.76 | metal-scrape-01 | -30 dB | it goes on
- 91.20 | blow-out-03 | -15 dB | a small puff: the light is out
