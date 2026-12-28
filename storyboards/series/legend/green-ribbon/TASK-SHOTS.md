# The shots: how every job works (fresh conversation each, gemini-4-neon-high)
The people, the room and the colours are finished files. A shot job puts them on stage and moves them. It draws no new face, body or furniture; if one is wrong, it says so in the report and does not repair it.
## Read only
SHOT-SPEC.md: "Rules of the whole film", the state rows and the text of YOUR shots · timing.json: your `shots`, `marks`, `lines` · the usage block at the top of each legend-gr file you use · the key picture of each shot.
## Work
1. One still per shot at its most important moment. Place, size and pose come from the key picture: measure faces, hands and big edges in it, yours within 3 percent. Picture, match.mjs against the key picture, look, correct.
2. Then the movement: body first, head a third of a second later, camera move, the ONE VISIBLE CHANGE in capitals. Everything breathes, flickers or swings from the first frame.
3. Strips at 12 pictures a second of every shot, large. Follow every arm from shoulder to fingertip, every hand on what it holds, the ribbon from end to end.
4. Checks on your seconds: limbgate, headcheck, armcheck, handcheck, legcheck, framecheck, purecheck. Report each finding you leave, with its second and why. List everything you skipped or loosened.
## Faults we never accept
A jump between two pictures · an arm that changes length or passes through a body · a hand beside the thing it holds · a head that moves with the body like one piece · a still television · any green that is not ribbon, tie or bouquet ribbon · an empty corner when the picture tips · a caption over a mouth.
Moments shared with the sound come only from `marks`. No number typed twice.
## The jobs. Each OWNS one scene file `tools/svg2d/lib/legend-gr-scene-<x>.mjs`: draw(shot, t, x) => svg body
| job | shots | seconds | key pictures |
|---|---|---|---|
| T (trial, first, alone) | 1 to 3, and `board.mjs` itself (pattern: ../plague-child/board.mjs; every other shot shows its number on black) | 0 to 6.4 | k1-first-v2 |
| a | 4, 5, 9, 10, 11 | 6.4 to 11.1 and 22.6 to 33.0 | s1-nell |
| b | 6, 7, 8 | 11.1 to 22.6 | k2-table, s3-room (mirror) |
| c | 12, 13, 14, 15 | 33.0 to 45.5 | k3-kitchen-v2, k4-hallway |
| d | 16, 17, 18, 19 | 45.5 to 57.8 | k5-ear-v2, k6-carpet |
| e | 20, 21, 22, 23 | 57.8 to 68.3 | k7-body |
| f | 24, 25, 26 | 68.3 to 81.2 | k8-road-v2 |
| g | 27, 28, 29, 30 | 81.2 to 94.8 | k1-first-v2 from behind, k6-carpet |
| h | 31, 32, 33, 34 | 94.8 to the end | k9-last |
Only job T touches board.mjs. After T, the producer looks at seconds 0 to 4 before a to h start. Then three jobs at a time.
