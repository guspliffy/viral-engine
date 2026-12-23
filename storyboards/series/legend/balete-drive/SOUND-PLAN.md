# Sound plan of "Only in the mirror" (23 Dec 2026)
Nobody has listened yet: everything here is set by numbers and spectrograms. Jonny judges.
**Build** (repo root, about 3 min; numpy + scipy; samples stay outside the repo, about 3 GB):
`python3 -I CLIP/song/samples.py <folder>` · `python3 -I CLIP/song/score.py <folder> out/legend-balete-drive/music` · `python3 -I CLIP/balete-mix.py <folder>`
Out: `out/legend-balete-drive/mix.wav` (board clock, 106.77 s, 48 kHz) + `voice / music / fx.wav` (they add up to the mix) + `mix-report.json` (voice margin per line, every sound with its second). New timing.json = run the last two again.

## Rules of this film's sound
- **Wiper = the clock.** Thunk on every .75 s of board time (BP.WIPE), so on every reversal in the picture. 80 bpm for all music; one waltz bar = two strokes. Off: `wipeStop` to shot 12, and from 21 on. 13-17 muffled. 31: one last stroke.
- **Inside** = roof rain + muffled engine, **outside** = open rain; hard cut with the picture. From `backDoor` on, open rain leaks in.
- **The string** D (cello + bass, bare): 0.0 and 31, the same bow.
- **Her light** = piano E flat, 29 cents flat, + a real bulb: shots 1, 3 ("White"), 5 ("seven"), 10, 25, 31. Any new flicker in the picture needs this note.
- **The daughter** = own waltz in D on one real music-box tooth, re-tuned (0 cents off at 13, 20, 30). F# A D / C# B / A F# G / E ... Its first three notes are the violin in 28.
- 14b loses teeth, 16 runs down 50 cents while strings climb, 17 one violin plays it in minor, at `froze` the last tooth sticks (three strikes). 20 whole, cut by `lampOut`. 30 whole, alone, ends on D.
- **No music at all:** 19, first second of 20, 24 until "And he didn't turn around", 27. **Silence:** `still` to `fall` (heart, his breath, one drop at `openEyes`).

## What plays where
| shot | sounds |
|---|---|
| 1-2 | string, light, wipers, plastic; roots creak on the strokes at 3.0 / 3.75 / 4.5 |
| 3-4 | cellos in eighths; car passing in the flood, horn, far thunder; six steps down in the turn |
| 5-8 | three box notes; radio key, static, old driver band-passed; thunder + first big hit at `flash1`; cellos and hinges slide at the wreck |
| 9-12 | one violin note higher per look; at the eye all of it, cut dead by the wiper; towel = rush up + one drum; three plucks = her fingers |
| 13-17 | marimba ringtone + buzz; waltz; stab on `maskBlink`; plastic sinks in; a woman's sob, cut off by the freeze |
| 18-20 | thunder, tyres, four roots on the glass; seat creak rising, door, one wet step; warm strings |
| 21-22 | bulb pops; four blows = crushed cans at a third of their speed + real car crash + drum, glass, hinge; rain, one bowed note per look |
| 23-24 | sixteenths, a minor third higher per picture, horn, real crash at `bang`, a wheel running down; her breath far off, engine up at `away` |
| 25-29 | roots, strings closer, dead stop at `still`; warm chord; rain back, door, car rocks |

## Levels
Voice -13.4 LUFS; under a line everything else steps down once and stays 8.5 LU below; no pumping. Whole mix -14.0 LUFS, true peak -1.6 dBTP (the same after 1.08x).
## Rights
VSCO 2 CE, VCSL and 44 Freesound recordings, all CC0 (`samples.py` prints number, title, recorder and refuses anything else); the rest from the horror shelf. Music: own.
**Nothing generated any more** (second pass, 23 Dec): the fourteen generated shelf sounds were rebuilt from real recordings, table `REAL` in `balete-mix.py` (roots = creaking chair, slower, + wet cloth squeezed; heart = a dull knock on wood, much slower; garland = bones rattling, tiny). Only the radio static is made, because static is noise.
