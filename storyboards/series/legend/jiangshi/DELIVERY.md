# The Jiangshi: delivery notes
| phase | target $ | meter at its start | cost | note |
|---|---|---|---|---|
| story (own thread) | - | - | not measured here | words, voices, painted pictures; its cost can only be read in that thread (the other stories of this week: 5 to 9) |
| look, plan, timing, briefs | - | 0 | 3.9 | |
| design wave (heads, bodies, hall, breath + props, sound) + the father | 25 | 3.9 | 26.7 | 1.7 over: the father alone 7.7, painted new for "scarier still" |
| board (3 composers) | 35 | 30.6 | 10.3 | each coded pictures and movement |
| check + fix (the director's own frame round) | 8 + 15 | ~41 | ~4 | no Codex check, no second round |
| render, delivery | 5 | ~45 | ~4 | render 28 min of waiting: four videos on the farm at once |

**Build ~$49 (target 88). Start 19:35, delivery ~22:10 Berlin: 2 h 35 min, 25 min of it stopped by the 5-hour limit.** Final: 96.35 s at 1.08x, 1080x1920, -14.8 LUFS, peak -1.9 dBFS.

## Gate report (picture)
framecheck PASS (1041 samples), limbgate PASS (52 findings, all intended, looked at in 12 fps strips), no NaN, biggest frame 521 KB. wordcheck: 3 of 26 lines were off the voice, words laid on the voice before the board.
The frame round changed: whose breath a cloud is (12, 18, 36, 37: never a cloud beside a dead mouth; while Mom says her last line nobody breathes), more fear in frame 0 and the teeth press through the paper from the first frame, the roll in 32, the crouch in 26 and 29, his arms visible in 30.
Staging rule: his chin is above her hair in every asleep / empty shot; when the jaw hangs down in 22, 23 it hangs beside her hair, never at mouth height.

precheck on the final: 168 findings, all read: his long neck (drawn in one piece, the check measures the gap), his jerks (still, then 3-4 frames), planned cuts. The opening check flags shot 2 (2.87 s against 2.5: the paper is sucked onto his teeth and let go again, not a hold) and shot 4 as the same place as shot 1 (meant: we come back to it).

## Fixes that were on test
- State table in the shot spec (#532): worked, no state mistake (paper, patch, braid, whose breath) in the frame round except three clouds that read as the wrong person's, which the table did not name: next time it gets a column "whose breath is seen".
- Word check (#535): worked, 3 of 26 lines were laid on the voice before the render.

## Sound
104.03 s, -14.7 LUFS, -1.9 dBTP; every line at least 7.8 dB over music and sounds (1-4 kHz). Own score: bamboo flute, strings and brass from real recordings; the flute shrinks to one thinning note whenever she holds her breath. No hum, no whoosh, no old game sounds. No new generated sounds (the generator's source could not be fetched), only takes from our library, layered.
For Jonny's ear: the Walker (js-walker, new voice, on trial), L05 a little noisy, L21 the shout.

## Left over
9: Mom hides part of the stool. 16: the burning paper is small. 26: at his first two places he is small on purpose. 37: a window stands behind them instead of the door of the painted picture.

## Stock
Used: Red Envelope puppet method, set bank. Added: js-* people, the father in three states, breath, paper + bell props, set jiangshi-hall.

## Version 2: the usual narrator (Jonny, 22 Dec 23:00 Berlin)
The storyteller (N, reaper-ref) reads the ten lines the girl told in version 1; she keeps the six she says aloud. L19 is now "She held her breath." (the narrator never tells anybody not to breathe). Same cut, same music, new captions; only the parts that changed were drawn again (patch-render.mjs).
Every line at least 7.8 dB over music and sounds, mix -14.7 LUFS. Version 1 is kept as final/jiangshi-v1-1.08x.mp4. For Jonny's ear: "jiangshi" at 0:08 and the narrator at 0:26 and 0:34.
