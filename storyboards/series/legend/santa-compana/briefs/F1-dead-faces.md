# F1: the dead, one fix (stage: fix). Owner: `tools/svg2d/lib/folklore/cast/shroud*.mjs` only
Read: `briefs/COMMON.md`, `briefs/A1-dead.md`, the header of `shroud.mjs`, then LOOK at `design/ref/key-I1-A-v2.jpg`,
`key-I2-v2.jpg`, `key-I3-v2.jpg`, `key-I5-v1.jpg` (Jonny's approved look) next to `proof/combo.mjs` FRONT1, WALKB, WINDOW, SNIFF, SIDE, GRAB20, POUR.
Jonny on monsters: "more rich in detail and a bit scarier"; "really dangerous and close to even disturbing".

**What is wrong.** The forms move well and read as one cloth, but the picture is grey marble: the height-field tones make
small camouflage patches, faces drown in them, eye dents and noses get lost, the far rows look like pebbles, and the
empty pocket in WALKB reads as a skull. The checker's value plan (`design/valueplan-patch.txt`: pale faces, darker cloth) helps but is
not enough. Do not keep tuning the light.
**The fix: a hybrid.**
1. CLOTH: the height field stays as the shape and the motion, but is drawn calm: base + one large shade + one light, no
   patch smaller than a hand; long ink fold lines that run from head to hem and pull tight from face to face, a rim line in candle blue.
   A few sewn patches and seams, wet stains, drips. Detail sits in lines, not in speckle.
2. FACES: every face is a DRAWN illustration (ink-outlined vector paths, three-quarter / profile / front versions as the
   forms need), placed on the anchors that exist: the cloth is stretched over a skull = long pale oval, brow ridge, two deep
   black eye dents with a lid fold, nose bridge, sunken cheeks with 3-5 stretch lines, one tall black open mouth with cloth
   threads across it and the jaw hanging, NEVER a grin; stitches over the scalp, a wet drip, light from the candle side,
   hard shade on the other. Outline breaks where the cloth runs on into folds, so it is not a mask stuck on.
   At least 6 distinct faces (screaming, sobbing, mouth sealed by cloth, blind and calm, old and toothless, child-size is NOT wanted).
   Mouth opening, breathing (cloth sucked into the mouth) and head turns keep working from the existing parameters.
3. THE LEADER (big bent head over the brother in FRONT and SHOULDER) gets the most detail: about 2x the other faces, long
   neck of cloth curving down like the key, sleeve hands on the shoulders if the form has them.
4. FAR ROWS: small simple faces (oval, two dents, mouth, one outline each), clearly rows of heads getting smaller, paler air.
5. WINDOW: faces and flat palms pressed on glass, one huge mouth behind the hole; dark between them.
6. WALKB's empty pocket: a man-shaped hollow with no nose, eye or mouth-like shape: one tall dark fold.
**Keep**: every export, anchor, parameter, state name; determinism; no pops (faces move continuously). Size per form
<= 260 KB. Render at most ~1.0 s a form.
**Proof**: `node storyboards/series/legend/santa-compana/proof/combo.mjs <outdir> FRONT1 WALKB WINDOW SNIFF SIDE GRAB20 GRAB21A POUR SHOULDER TABLE7A`
beside the keys at 540 px and one at 1080; then motion strips (8 stills, 1/15 s apart) for POUR, the grab pull and the rise. One round of your own
corrections, then stop. Another agent changes the other libs at the same time: do not touch them. Sheets as jpg to
`/mnt/project-files/videos/folklore-legend/santa-compana/sheets/F1-*.jpg`. Do not commit. Report under 200 words: what changed, sizes, what is still weak.
