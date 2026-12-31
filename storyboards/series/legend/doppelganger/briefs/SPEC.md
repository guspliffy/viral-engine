stage: build
# TASK: the shot spec of the whole film (Opus helper, one run)
Write `SHOT-SPEC-P1.md` (shots 1-9), `SHOT-SPEC-P2.md` (10-19), `SHOT-SPEC-P3.md` (20-28) and `SLICES.md` in this clip's folder, at most ~250 lines a file. Sonnet builders draw from it and make no creative choice: every number, pose name, cue and overlap is yours.
## Read (slices, not whole libs)
`STORY.md` (locked), `design/DESIGN.md` sections 1, 6, 8, `timing.json` (shots, lines, cues in 1x seconds), the USAGE header of `tools/svg2d/lib/legend-dg-scene.mjs` (the one call that composes a frame; builders use SC.scene + SC.girl / mama / papa and nothing lower unless you say so), `legend-dg-world.mjs` (VIEWS, SPOTS, MIRROR_AT), and the USAGE headers (the leading // lines) of: `folklore/cast/dg-girl.mjs`, `dg-heads.mjs`, `dg-parents.mjs`, `dg-hands.mjs`, `legend-dg-mirror.mjs`, `legend-dg-wreath.mjs`, `legend-dg-outside.mjs`, `legend-dg-props.mjs`, `legend-dg-room.mjs`. The board kit x: header of `board.mjs`. Key pictures: `design/ref/*small*` (I1 = shot 1, I4 = 15, I6b = 24, I7b = 28).
See the space: `node tools/svg2d/lib/legend-dg-scene-proof.mjs [shots,] <outdir>` renders views with people on their spots (sheet.jpg, under 1200 px wide only after scaling). You may add your own trial poses in a COPY of that proof under /tmp to settle positions; that is the point of the step: a pose name + spot that you have SEEN working is worth ten lines of text. One look per part, not per shot.
## What each shot entry holds
Shot n, 1x times, what the viewer must feel and read in one line, the view (+ lerpView push from/to with easing and times; a camera that never quite rests, no push over 6 %), door/shutter/frost/snow/wreath options, the cast table: actor, spot (new coordinates if you moved it), pose + parameters over TIME (in cue names + frame offsets, not raw seconds), head: expr from/to with times, look, talk line id, blink; layer / overlap (what covers what); hands: what is touched, exact point source (`at.*`); props; secondary motion (lag of plaits through `past`, skirt sway, shawl fringe, flames lean); the detail the eye finds on the second watch; what must NOT be seen.
Movement rules: lead and lag (eyes 3-4 f, then head, then body), settle after every move, nobody frozen while another speaks (breath, blink, weight), no move under 5 f except blows and jerks, no two identical framings in a row, 70 % close or medium.
The double's clues: no shadow, no footprint, no print on frosted glass, no snow on her, no glint, no blink (Klara does), silent knock. Never pointed at by the camera.
## Facts found by the makers (binding)
- Shots 3, 22-24: use `palmMeet`'s own spacing (neck 1.0 hh from the palm); spots dg23 / klara23 are too close. It returns whole girls; pass it as an actor with `svg`. Draw order noHand, noHand, frost, hand, hand when frost lies behind the hands (24).
- paneSit (1, 4): the table's near edge and the bowl are drawn between head and hands (`o.mid`).
- Shot 1 must match key I1 in the first frame: the pair big, noses either side of the glass, wreath + parents small above Klara. Shot 2: the wreath may not cover the parents' faces: give it its own `at`.
- 13 needs its own view: the wall hook is out of the MIRROR frame (M1's proof used { C: [210, 440, 128], yaw: -97, pitch: 0, F: 1500, cx: 540, cy: 900, cut: ["south"] }).
- 15: `MI.GLASS15`; mirror pose DW.MIRROR_AT[15]; Papa `holdMirror` with corners; his chin just over the crest, hands at `MI.mirrorEdge` 0.42-0.6 round the carved rim (his fists must GRIP it: draw the mirror as `mid`, hands last). In the glass Mama and Klara whole, and a clean gap of night where the double stands.
- 26: the back of the mirror, both look down into it toward us. 28: `MI.behindGlass` + `MI.GLASS28` + `blows`. 23: `MI.swapLight`, `MI.emberLit` for the warm side.
- Girl face at yaw 110-150 is a blank cheek: never hold there. Papa's parting slides between yaw -32 and 0: turn fast.
- Mama's `letGo` and `holdHands` were not tried with the girl's `handUp`: settle the point where the hands meet and write it down (shot 18 / 21 close-up: `holdHands` as a picture of its own, k 600-1000).
- Doors: at 98 deg the leaf stands clear of Mama in DOOR-OUT; at 80 it hides her.
- Weight: cap 1300 KB of svg a frame; the mirror doubles the people.
- Captions sit at y 420 (band 200-640, up to 940 wide): no face of importance there, or give another y for that shot in SLICES.md (table `CAPY`).
- Look up `design/DESIGN.md` 8 for what the pictures got wrong.
## SLICES.md
Twelve slices s1..s12 of 2-3 neighbouring or same-view shots, each with file name, shots, lib headers to read, shared helpers. If two slices need the same trick (hand-to-cheek wipe, Mama + Klara standing together, the pane pair of 1 / 3 / 4, the door group 9-20), name it as a SHARED helper in `CLIP/shared.mjs` with its signature, one owner, and write that helper YOURSELF (small, tested on one sheet), so that the same people stand the same way in every shot.
## Done
Files written, `shared.mjs` runs, no commits of other people's files; commit yours by path. Report: at most 15 lines (shared helpers, moved spots, open questions with your own answer).
