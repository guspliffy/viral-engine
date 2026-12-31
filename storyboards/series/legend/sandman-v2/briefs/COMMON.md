# The Sandman v2: what every brief shares (director, 22 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/sandman-v2. LIB = tools/svg2d/lib. CAST = LIB/folklore/cast. Branch sandman-v2-video, one shared checkout.
- **Truth:** CLIP/STORY.md (LOCKED), CLIP/design/DESIGN.md + CLIP/design/RESULTS.md (what to take from the pictures and what NOT), CLIP/design/ref/*.jpg (Jonny OKed this look). Contracts in code, import them, never copy a number: LIB/legend-sm-look.mjs (SM: moods, every colour) and LIB/legend-sm-plan.mjs (SP: every framing, head centres, sizes, who is left and right). Read both headers first.
- **Feeling:** "Someone with my mother's voice tells me it's morning, and I must not look." His gestures are tender, his body is a nightmare.
- **THE BAR IS THE KEY PICTURES.** Figures are **soft puppets** (the Kuntilanak / Red Envelope way Jonny likes "a lot"): every part its own hand-cut curve typed from the key (measure it: crop + grid), in units of hh (crown to chin), layered back to front. Joints overlap under the ink (no gaps, no hinge circles), parts bend as curves through 3-4 points, nothing scales or squashes visibly, nothing pops between two frames.
- **HANDS ARE SIMPLE** (Jonny, said again and again): one clean silhouette, a clear thumb, at most 3-4 short rounded lobes. No finger lines, knuckles, nails, claws. His are LONG, but the same mitten idea: long tapering lobes, soot-dark tips.
- **ARMS** are what Jonny looks at for glitches: the shoulder flows out of the torso, elbows stay on one side per shot, no stump, no stray arm. A hand that holds something touches it in every frame.
- **Pose, not 3D:** a few well-drawn poses at a fixed angle, each with small ranges. A new angle = a cut and another drawing.
- **Living children move, always:** eyes lead, then head (3-4 f later), then hand; hair and cloth follow (lag 5-8 f), one small overshoot; breath 3-4 s; blinks at uneven seeded times (only when eyes are open). **THE SANDMAN IS THE OPPOSITE:** dead still, then ONE fast smooth move (5-9 f), then still; his head turns like an owl's, past where a neck stops; only sand and coat hem move while he holds.
- Every state is a pure function of (t, state numbers): no Math.random, no clock, no state kept between frames.
- No blood, no wound, no veins, no pain. Taken eyes = marbles; the lids are simply closed. No numbers or letters on the clock or anywhere.
- LINE and FINISH: header of legend-sm-look.mjs. Flat tone + one hard-edged shadow shape + few light strokes. No glow blobs, no soft airbrush, no perfect vector flatness. Gradients only for light.
- Size: a whole frame stays under 700 KB svg; your share is in your brief. Textiles = one <pattern> per cloth per frame. Ids through SM.uid(); every clip / pattern id unique in the frame. No svg blur filters.
- Gates read logs: arms, hands, legs, heads you draw are logged with logArm / logHand / logLeg / logHead of LIB/limbs.mjs (grep how CAST/re-bodies.mjs, re-hands.mjs, re-heads.mjs do it), owner "mina" | "emil" | "mother" | "sandman" | "owl1..3".
- Worked examples to borrow from freely (grep + slices of 60 lines): CAST/re-heads.mjs, kun-heads.mjs, kun-hair.mjs, re-bodies.mjs, re-hands.mjs, re-closeups.mjs, LIB/legend-re-home.mjs, legend-re-props.mjs.
- Machine: 4 cores shared by four agents. Simplest loop: your own proof file writes a .svg, then `node out/tools/shot.cjs in.svg out.jpg <w> <h>`. Stills at 360x640 to 540x960, a full frame only when needed. No video renders, nothing over 60 s in the foreground. Scratch files in out/<your task>/ (gitignored).
- Look at your picture BESIDE the key at the same size, early (after the first rough pass) and before you report. Images you open: long edge <= 1200. Be economical: few, combined looks (a sheet of 6-9 states) instead of many single ones; do not re-read what you have read.
- Commit after the first write and after each item: `git add <own paths>; git commit -q -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md, a README or another task's file.
- Sheets for the director: JPG, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/sandman-v2/sheets/ .
- Every file starts with a USAGE header (max 45 lines): the shot writers use ONLY it.
- Report: STATUS / FILES / CHECKS / NOTES / LEARNED, at most 150 words. What is still below the key is named, not hidden.

## The contract between him (M), children (K), eyes + owls + sack (O), room (R), scenes (S)
Screen px everywhere; k = px per hh; yaw + faces screen right (0 front, 35 three-quarter, 90 profile, 180 from behind); pitch + looks down; roll + tips clockwise. `light` = { from: [x, y], a: 0..1 } warm lantern; `rim` = "left" | "right" side of the cold moon rim.
- K: `minaHead(o) | emilHead(o) | motherHead(o)` (CAST/sm-heads.mjs), o = { x, y, k, yaw, pitch, roll, expr, look: [lx, ly], talk 0..1, lids: { L: 0..1, R: 0..1 } (0 open .. 1 shut; screen left / right), flat: 0..1 (the lid lies flat: the eye is gone), iris: { L: "brown" | "blue", R } , tremble 0..1, sand 0..1 (gold grains on lids and lashes), t, seed, light, rim } -> { back, front, at: { crown, chin, mouth, eyeL, eyeR (centre of each closed lid), lashL, lashR (where a finger tip rests), earL, earR, brow, neckTop } }.
  `kidBody(who, pose, st)` (CAST/sm-bodies.mjs) -> { back, front, hands, at: { headAt: { x, y, k, yaw, roll, pitch }, handL, handR, ... } }; `kidHand(pose, { x, y (wrist), ang, k, side, sleeve })` -> { under, over, at: { palm, tip, grip } }.
  Order for one person: head.back, body.back, body.front, head.front, body.hands.
- M: `sandHead(o)`, `sandBody(pose, st)`, `sandHand(pose, o)`, `sandStream(o)` (CAST/sandman.mjs), see brief M1.
- O: `marble(o)`, `sack(o)`, `owlChild(o)`, whole pictures `sackInside(o)`, `lookUp(o)`, `nestView(o)`, see brief O1.
- R: `room(view, o)` -> { back, mid, front, light, at }, props `lantern(o)`, `clock(o)`, see brief R1.
