# Lock it twice: the sound mix (`lock-mix.py` -> `out/l2/mix.wav`, 25 Dec 2026)

48 kHz stereo, {LEN} s (= timing.json `end`). **{LUFS} LUFS, true peak {TP} dBTP.** Tightest line: {WORST} (its smallest number in the table).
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
