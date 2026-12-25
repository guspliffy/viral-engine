# Lock it twice: the sound mix (`lock-mix.py` -> `out/l2/mix.wav`, 25 Dec 2026, story v4)

48 kHz stereo, {LEN} s (= timing.json `end`). **{LUFS} LUFS, true peak {TP} dBTP.** Tightest line: {WORST} (its smallest number in the table).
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
