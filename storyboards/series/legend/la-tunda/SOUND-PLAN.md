# La Tunda: music and sound plan v2 (22 Dec 2026)

**Why:** Jonny 22 Dec 10:47 Berlin, on the first sketch: "i like te music but without the video its a bit nonesaying also i htink we could have more soundeffects and more horrific music that supports the vibe of the video you could also ask codex for ideas". This file REPLACES the MUSIC / SOUND column and the music section of STORY.md.
Sources: Codex's answer (`sound/codex/music-ideas-answer.md`) + ours. Listening version of the whole film: `sound/sound-test-v2.mp4` (made by `sound/timeline.py`, `film-sound.py`, `film-video.py`).

## The idea
1. **Two marimbas (Codex).** Mama's is soft and round. A second one, hard and dry, plays along: too late at 0 s, wrong at the end at 17 s, a TOCK instead of "dos" at 45 s, wild tries at 59 s, note by note right behind Luz at 65 s. At 70.8 s it plays the last note with exactly Mama's sound. From then on nobody can hear which one it is.
2. **A real horror orchestra under it, only while she is near:** scratching violins, broken low cello, bass clarinet, snarling low brass, struck wood. It gets worse with every affection she shows. No hum, no drone, no synth.
3. **Every new hand and leg makes a sound:** wet roots, joints, cloth, fingers. Ordinary sounds in an impossible number.
4. **Home sounds truly beautiful** (25 s and 87 s). No warning note in the kitchen: only the whisking that nobody does.
5. **Four hard silences**, everything cut with no tail, air too: 8.6, 56.6, 68, 93.

## Shot by shot (seconds of STORY.md)
| s | shots | music | sounds, ★ = should frighten most |
|---|---|---|---|
| 0-2.6 | 1 | the song, right and warm; the hard marimba joins late; one low note on "leg" | hot noon insects; the whisk grinds in thick mud, ★ TOCK on "leg" |
| 2.6-4.6 | 2 | violins scratch as the third hand lands, the song's last note goes wrong | ★ fingers moving through hair, very close |
| 4.6-8.6 | 3-4 | scratching violins grow to the cut | TOCK steps, seeds, a bubble in the print |
| 8.6 | 5 | SILENCE | only her voice |
| 10.8 | 6 | broken cello strokes | ★ the arm folds: wet root, small joints |
| 13.6-21 | 7-8 | lonely cello; the song stops one note too low | the whisk snaps; close wet chewing |
| 21-25 | 9 | strings sink and swell, cut at home | water fills three footprints |
| 25-31 | 10-11 | warm marimba, soft drum; the fourth beat is empty | birds, cups; TOCK on the empty beat, chewing |
| 32-36 | 12-13 | running hand drums, then single scratches with holes | mud steps; ★ sandals knock together |
| 36-40 | 14 | the song far too sweet over the scratches | the comb catches in his hair |
| 40-56.6 | 15-21 | one pulse from 72 to 160, orchestra climbs with it; almost nothing left at "I know"; lowest hit when he lets go; scream at the end | TOCK for "dos"; ★ many hands push through cloth, joints crack left and right |
| 56.6 | 22 | SILENCE | Luz's voice |
| 58.8-65 | 23-24 | wooden sticks and plucked strings stumble; the hard marimba starts again and again, faster | finger taps that multiply; TOCK in every gap; the family drum, far |
| 65-69 | 25 | Luz's notes, the hard marimba right behind them; SILENCE | one low breath |
| 69-73 | 26-27 | C4, warm: relief. "Cuatro." The same C4, same sample, same loudness, nothing else | cloth: all hands drop |
| 73-82 | 28-30 | full hunt; every stroke of the family drum takes a layer away, the fourth ends it | ★ tree tears out of the mud, legs unfold, wooden legs stab the water, one slams down; then birds |
| 82-87 | 31-32 | the whole song; its last note comes a little too early | wading, the dog's low growl, the mud sound of second 2 |
| 87-93 | 33-34 | the song, perfect | cups; whisking somewhere; one shrimp on a saucer |
| 93 | 35 | SILENCE | the real mother, far away |
| 95.6 | 36 | nothing | the question very close; as the camera sinks to the leg one soft grind of wood, one dry TOCK, black |

## For the build
- New sounds: recipes `sound/recipes-tunda.json` (Stable Audio, free); the picked takes are in `sound/fx/` and `sound/beds/`. Move them to the library with the clip; none come from the old game library.
- Music at least 8 dB under a voice; loudest moments (28-30) sit between the lines. The pulse 40-56.6 must climb without a break.
- Codex's three warnings: don't warn the viewer in the kitchen; nothing supernatural (no monster roar, no changed voice); each scare keeps its own sound, don't spend everything before the counting.
