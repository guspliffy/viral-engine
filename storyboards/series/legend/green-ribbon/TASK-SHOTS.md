# The shots: how every job works (fresh conversation each, gemini-4-neon-high)
The people, the room and the colours are finished files. A shot job puts them on stage and moves them. It draws no new face, body or furniture; if one is wrong, it says so in the report and does not repair it.
## Read only
KEYS.md: your key pictures · SHOT-SPEC.md: "Rules of the whole film", the state rows and the text of YOUR shots · timing.json: your `shots`, `marks`, `lines` · the usage block at the top of each legend-gr file you use · the key picture of each shot.
**Our own example:** `tools/svg2d/lib/legend-br-scene-a.mjs` (The Succubus, a finished film of ours the producer likes): read its first shot for how body, late follow-through, camera, breathing and light run together, and open design/bar/succubus-people.jpg and design/bar/teke-first.jpg: that finish is the least we accept. Learn the way of moving, copy no pose, person or picture.
## Work, in one go
**Nothing is rendered on this PC** (the producer's rule): no film, no ffmpeg, no frame sequence, no preview video. Only the two sheets of still pictures, strips of eight at most.
Start from KEYS.md: the measured points of your key pictures. Put heads, hands and big edges exactly there; a shot without a painting takes its sizes from the nearest one.
1. Write the whole scene file with all your shots AND their movement: body first, head a third of a second later, camera move, the ONE VISIBLE CHANGE in capitals. Everything breathes, flickers or swings from the first frame.
2. One sheet: every shot at its most important moment, beside its painting, and under it a strip of eight pictures over the shot. Follow every arm from shoulder to fingertip, every hand on what it holds, the ribbon from end to end. Write down all faults, fix them in one edit. Once more if needed, then stop.
3. Checks once, at the end, on your seconds: purecheck, limbgate, headcheck, armcheck, handcheck, legcheck. Fix real findings in one edit, name the rest with second and reason.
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
**Job T sets the finish for all jobs, in board.mjs, once:** the paintings have one paper grain over EVERYTHING (cloth, skin, wood, walls), our parts are smooth next to them. Lay it over the finished picture with `paperDef()` and `grainFill()` from legend-gr-look.mjs: dark and light specks of 2 to 4 px, clearly seen in the dark velvet and wood, half as strong on faces, none on the television glass; it stands still while the camera moves less than 1 %, otherwise it moves with the picture; never new noise in each frame. Below it a soft edge shade (corners 25 % darker). Compare with k1-first-v2 at full size.
**Who stands where in shots 1 to 3 and 27:** Nell with `handR: { ..., behind: true }`: her arm runs behind his neck, only the fist lies on the tie. Shot 1: x 965, y 1822, k 335, yaw -12, pose kneelPull, handL at [602,1287] pull, handR at [306,1298] pull with behind: true, head mode side at 564,817, yaw 2, roll -49. Jack's head beside his painting: x 243, y 915, k 443, yaw 35, pitch -15, roll -25, mode "tv", "asleep".
**Nell's places in the other shots (measured on the paintings, Astra's numbers; full painting size 1080 by 1920; light from the set):**
- 12 B (k3): x 537, y 1687, k 205, yaw 180, pose stand, handL [480,360] cup, handR [667,380] cup, head { mode held, x 580, y 307, yaw 180 }.
- 15 A (k4): x 529, y 1307, k 162, yaw 4, pose walk, step, head { mode side, behind: true, yaw 19, roll 177 }, ribbon { drop 2.1 }. 15 B: without `behind`, the head swings in front of her hip.
- 16 (k5): x 652, y 1560, k 350, pose bend, bend 1, handL [547,1453] pull, handR [360,1453] pull, head { mode side, yaw 24, tilt 158 }, ribbon { drop .46 }. Her skirt ends in a straight edge at y 1560: the back of the chair must cover it.
- 21 B, 22 (k7, room tipped 14): start with x 400, y 1935, k 300, yaw 8, pose hug, roomTip 14, handL { to [359,1222], mode grip, dir 200 }, handR { to [80,1229], mode grip, dir 150 }, head off; then move her until her fists close round HIS WRISTS, in the painting at 267,1177 (his right) and 543,1243 (his left).
- 33, 34 (k9): x 490, y 1500, k 190, pose hug, handL [580,896] pull, handR [429,896] pull, head off; her hands sit at the ends of the knot.
- In every moving shot pass `past`, or hair and hem stand still. Her dress has no flowers although the paintings show some: decided, stays plain.
Only job T touches board.mjs. After T, the producer looks at seconds 0 to 4 before a to h start. Then two jobs at a time.
