# Task 2: the first picture, then seconds 0 to the end of shot 3
Work in FOUR STEPS. After each step make the comparison picture, publish nothing as finished yourself: stop and report, the director decides. One target per step.
## Step A: Jack's head (stop after it)
Target: Jack in design/ref/k1-first-v2.jpg (asleep, head back) and design/ref/s2-cast.jpg (awake). File `tools/svg2d/lib/legend-gr-jack.mjs`.
What it should look like: a tired, kind man of thirty: broad soft jaw, straight strong nose, heavy dark brows, a full mass of dark brown hair with a side parting that falls in a few broad curls over the forehead, stubble as short fine strokes that thin out towards the cheek, skin as in k1-first-v2 (cheek #c78e7b) with 2 to 3 cut shadow patches. Measure his head in k1-first-v2 (width : length, eye line, nose length, mouth width) and write the numbers into the file's head.
Wrong would be: hair as separate straps or a helmet, stubble as a grey area, a round cartoon head, a young boy.
Compare: `out/legend-gr/trial/jack-beside.jpg` (painting left, yours right, same cut, same size; asleep, awake, frightened).
## Step B: frame 0 as one still (stop after it)
Target: design/ref/k1-first-v2.jpg, nothing else. Measure where things lie in it (faces, knot, both her hands, collar, chair back, television, mirror) in parts of the picture and place yours within 3 percent. Files `legend-gr-jack.mjs` (body: a person of the movement base, new clothes, `fine: true`), `legend-gr-room.mjs` (the ONE living room of s3-room.jpg, painted 200 px past every edge, in layers a scene can put people between), `legend-gr-scene-a.mjs`.
What it should look like: two heads side by side fill the middle of the picture; the green knot below them between her hands; warm oxblood and mustard sink into black, cold television light from the lower right on every edge that faces it.
Wrong would be: small people in a big room, evenly lit, an empty wall, a floating hand, a ribbon like a pipe, two rings on Jack.
Compare: `frame0-beside.jpg`, each half at least 700 px wide.
## Step C: shot 1 moves, then shots 2 and 3
SHOT-SPEC.md shots 1 to 3 and the state table, clock from timing.json (`shots`, `marks`, `lines`). `storyboards/series/legend/green-ribbon/board.mjs` with TIMELINE, CUTS, captions (pattern: plague-child/board.mjs); after shot 3 a plain dark picture for now. Everything breathes, flickers, swings from t 0.
Strips `strip-1.jpg`, `strip-2.jpg`, `strip-3.jpg` at 12 pictures a second, large.
Wrong would be: anything that jumps between two pictures, a hand that slides on the silk, a still head, a still television.
## Step D: checks and clip
limbgate, headcheck, armcheck, framecheck, purecheck from 0 to the end of shot 3. Trace all four arms from shoulder to fingertip on the strips. Arms never change their length. `trial.mp4`: `node tools/svg2d/board-render.mjs storyboards/series/legend/green-ribbon/board.mjs out/legend-gr/trial/trial.mp4 --from 0 --to <end of shot 3> --live`, full size, silent. Report every fault that is left with its second, and list every check you skipped or loosened (`creature`, `hidden`, `intended`) and why.
