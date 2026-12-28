# Task 2: seconds 0 to the end of shot 3
Nell is accepted (her sheet and the notes on it are the standard). Now SHOT-SPEC.md, shots 1 to 3, with the clock in timing.json (`shots`, `marks`, `lines`).
## Write
1. `tools/svg2d/lib/legend-gr-jack.mjs`: Jack (DESIGN.md; design/ref/s2-cast.jpg, k1-first-v2.jpg): a person of the movement base with a NEW head and new clothes, `fine: true`. Asleep with the head back, awake, frightened, talking; every view the film needs later (front, side, back, from above, from below), head slipped onto his left shoulder, sitting, standing, kneeling, sitting on the floor; clothes `home` and `wedding`. The tie is its own piece with `tight` 0..1, `torn` 0..1 and two hands on it.
2. `tools/svg2d/lib/legend-gr-room.mjs`: the ONE living room of s3-room.jpg, complete, painted 200 px past every edge, with layers a scene can put people between; television with moving snow and a soft light that depends on time; dust.
3. `tools/svg2d/lib/legend-gr-scene-a.mjs` and `storyboards/series/legend/green-ribbon/board.mjs`: shots 1 to 3 in full (captions, camera, light, shadow on the wall), TIMELINE and CUTS from timing.json, the rest of the film a plain dark picture for now.
## Look at it
Into out/legend-gr/trial/: `frame0-beside.jpg` (your frame 0 next to design/ref/k1-first-v2.jpg at the same size, at least 540 px wide each) · `strip-1.jpg`, `strip-2.jpg`, `strip-3.jpg` (12 pictures a second) · `trial.mp4` (`node tools/svg2d/board-render.mjs <board> out/legend-gr/trial/trial.mp4 --from 0 --to <end of shot 3> --live`, full size, silent).
Run limbgate, headcheck, armcheck, framecheck and purecheck on 0 to the end of shot 3. Trace all four arms from shoulder to fingertip on the strips. Fix what you find, look again, report every fault that is left. Then stop.
