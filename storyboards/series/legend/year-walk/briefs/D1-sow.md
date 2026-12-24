# D1: THE GHOST SOW (Gloson)
stage: design
You design AND code her yourself, once and properly. Read whole: CLIP/briefs/COMMON.md, DESIGN.md B, RESULTS.md, STORY.md shots 6-11, CLIP/SHOT-SPEC.md shots 6-11. Look at the painted sow pictures in CLIP/design/ref. Worked example for a coded monster's structure (never its parts or moves): `git show ref-doll:tools/svg2d/lib/folklore/cast/tuntschi.mjs` (header + skeleton).
WHY: she is the film's real danger at 0:14-0:29. A viewer must want to pull the girl away. Not a pig, not a boar from a hunting picture: a starved, huge, BONE-PALE dead thing with iron grown out of its spine that LISTENS. **gloson-v1.jpg and key-I2-v2.jpg are her: match posture, hide, holes, eyes, saw. RESULTS.md says what not to take.**
OWN: CAST/gloson.mjs (split CAST/gloson-parts.mjs if it grows), LIB/legend-yw-sow-proof.mjs.
FIRST the big head beside the painted head as a rough shape; detail only when silhouette and danger match.
BUILD
1. `gloson(view, o) -> { back, front, light, at }`, o = { x, y, k (as YP.VIEWS[view].sow says), t, seed, rise 0..1, tilt (deg), open 0..1 (jaw), ear 0..1 (flap lifts to listen), look [x, y], embers 0..1 or (i) => 0..1 (one number per ember eye, index 0 = head, last = tail), steam 0..1, shake 0..1, light }.
   - "BURST" (8, 11A; 3/4 from the front, she towers out of the snow, head over the girl, forelegs folded under, shoulders, saw ridge running back into the dark, flank with ember rows). rise 0 = under the snow, 1 = full height; she rises straight up, then her weight comes FORWARD. Sinking backwards = rise back to 0 (`back` may be clipped by the snow line YP.VIEWS.BURST.snow).
   - "SNOUT" (9, 10A; from the right, very near, side view turned a little to us): wet snout as big as the girl's face, split lip with the tusk grown through it, mouth cut much too far back, crooked small teeth in several rows, one ember eye with a slit, small ones under the hide behind it, needle bristles with ice drops. open 0 (listening, breath steams) to 1 (the roar: gum folds, a dark throat with a glow deep inside, dark plum gums (never bright red), strings of wet, lip skin pulled back in folds).
   - "SIDE" (whole body from the side, for the morning sheet and the cover pack): starved ribs and hips, heavy hanging head, long trotters.
2. `sawFin(o) -> { svg, front, at }`: only the ridge above the snow: 6-9 rusty broken teeth, knee-high, skin healed badly at their foot, scraps of cloth and fir twigs in them, the snow bulging before it and a clean furrow behind. o = { x, y, k (px height of the biggest tooth), dir (deg, heading on the screen), up 0..1 (0 = only a bulge), t, tip (1 = seen from high above, for CIRCLE) }.
3. `snowBurst(o)`: slabs and powder thrown up at rise .1 to .7, pure function of u 0..1, big readable pieces, falls back down.
4. The wave: `wave(u, dir)` helper -> embers function (a wave from head to tail, closing or opening; 11A uses it to go out one after the other, last one at the tail blinks once).
MOVEMENT is her own: nothing, then everything; listening = head tilts in two stops, ear lifts, breath stops. Skin over the shoulder slides, bristles tremble after the head has stopped.
LOG head and legs for the gates only if they are limbs of the base type (else say why not).
PROOFS: sow-beside-key.jpg (BURST and SNOUT next to the painted pictures, same size), sow-states.jpg (rise 0/.3/.6/1, open 0/.5/1, ear, embers wave 4 steps, saw in PATH and CIRCLE size, SIDE).
BUDGET: a view <= 260 KB. OUT OF SCOPE: girl, wood, shots.

DIRECTOR: you may tune the SOW line (only that line) in LIB/legend-yw-look.mjs so that after the "sow" mood the hide reads as pale and warm as in gloson-v1.jpg.
