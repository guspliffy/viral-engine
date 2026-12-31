DESIGN: FIX 14
Fresh check, 22 Dec 2026. Seen: 20 frames of set + people + hands + props at the plan's anchors, `out/ug/check/combo.mjs`; sheets SHEETS/check-1..3.jpg (beside the keys) and check-4-patched.jpg (s = as built, p = with the patches of 1, 2, 7, 8). Rose's hair and stage-1 profile are not judged (being redrawn).
Good, leave alone: every set, 8B, 9B, 16A, 16B, 20's faces and window, 27. Sizes between people fit. Bytes 144-453 KB (limit 700). No face in y 150-420; highest crown y 432 (Tom, 12).
"Tested" = drawn in the combination. Scene-side fixes marked (in combo) are already in combo.mjs: copy them.

1. **BLOCKING. rose-body.mjs, POSE.low, 18A from v .35.** Her arms are two straight pillars with round tops beside the head, about 0.3 hh of sky between arm and hair: they read as gravestones, not as shoulders. The sheet has hunched shoulders that come out from under the hair. Tested at v .15 .3 .45 .6 .8 1: a predator's hunch, no jump. In `LOW`, key 1 (v 0) stays; first two points of the arms, and the yoke:
   - aL key 2: `[-0.74, -0.04, 0.17, 0.17], [-0.86, 0.45,` -> `[-0.5, 0.06, 0.2, 0.2], [-0.84, 0.42,`
   - aL key 3: `[-0.7, -0.6, 0.17, 0.17], [-0.77, -0.12,` -> `[-0.42, -0.3, 0.2, 0.2], [-0.76, 0.02,`
   - aR key 2: `[0.92, 0.0, 0.17, 0.17], [1.04, 0.48,` -> `[0.56, 0.08, 0.2, 0.2], [0.94, 0.46,`
   - aR key 3: `[0.76, -0.56, 0.17, 0.17], [0.82, -0.08,` -> `[0.46, -0.28, 0.2, 0.2], [0.82, 0.04,`
   - yoke key 2: `[[-0.5, 0.1], [-0.42, 0.04], [-0.3, 0.05], [0.3, 0.05], [0.46, 0.04], [0.56, 0.12], [0.86, 0.46], [0.4, 0.86], [-0.36, 0.84], [-0.74, 0.44]]`
   - yoke key 3: `[[-0.44, -0.24], [-0.38, -0.24], [-0.28, -0.2], [0.28, -0.2], [0.4, -0.24], [0.48, -0.24], [0.74, 0.1], [0.36, 0.42], [-0.34, 0.42], [-0.68, 0.1]]`

2. **BLOCKING. rose-head.mjs, ROSE_EXPR.monster, 18A / 18B / 20.** Brow up, mouth a small "oh": she looks surprised, not dangerous (Jonny: dangerous, close to disturbing). Tested, better: `monster: { open: 1.0, bi: -.03, bo: .02, ba: .014, ms: .06, mo: .06, mw: 1.12, pup: .8 }`. Do not go above mo .06: at .075 it is a round O.

3. **BLOCKING. Shots 1 and 6 (and 9), her hand on his mouth: rose-body.mjs, POSE.grave and POSE.kiss.** At the default angle (-122 / -130) the lobes go up over his eye: frame 0 loses the crying face and the red lid. Fix: `n.ang ?? -122` -> `n.ang ?? -160` (grave), `n.ang ?? -130` -> `n.ang ?? -155` (kiss). Tested at full reach through `near: { ang }` (in combo): palm on the mouth, lobes to the ear, both shut eyes free, as key-I1. The way up (reach / hand 0..1) still needs a look. Pass his mouth as `near: { mouth: T.head.mouth }`; a top-level `mouth` is silently ignored.

4. **BLOCKING. legend-ug-plan.mjs, BEAMS, 12A.** The lantern (830, 930) is wholly behind Rose's coat, and Nell is half hidden: nobody sees where the beams come from. Fix: t.x 262 -> 222, r.x 600 -> 530, n.x 985 -> 975, lantern to the new ring point, and draw Nell + lantern AFTER Rose. Tested (in combo): the whole lantern shows on the coat's edge, as key-I3.

5. **BLOCKING. Shot 13, SLEEVE, lantern (700, 1500).** Nell has both hands on the sleeve, so the lantern hangs in the air; its foot is at y 1668 with nothing under it. Fix: a low stone under it, `stone({ x: 700, y: 1840, w: 300, h: 380, seed: 4 })` from legend-ug-yard.mjs, before the lantern. Tested (in combo). Best put into the SLEEVE set.

6. **BLOCKING. ug-bodies.mjs, Tom "gate", 14.** His flat far hand (about 130 px wide) covers half of Nell's face, the face he shuts out. Fix: `far: { target: [590, 1330], by: "palm" }`. Tested at u 1 (in combo): both her eyes are free. Make it the pose's default and check u 0 -> 1.

7. **BLOCKING. ug-bodies.mjs, Nell "kneelTop", 25 and 28.** The skirt ends in a flat hem at about y 1390 with nothing under it: she stands or floats beside the bed. The boots are drawn, but behind the skirt and past the frame edge. Fix: in `const boots`, every point x - 74, y + 48 (both bt() lists and both R.line). Tested: one boot shows under the hem at the right and she reads as kneeling. A second sole beside it would be better.

8. **BLOCKING. rose-body.mjs, bedTorso / bedPose, 22, 23, 24A.** Her left upper arm is a bare grey lump on the pillow, about 60 px clear of the body, a stump. The key has a sleeve. Fix: in bedTorso `const S = (az) => { const x = X(az, 0.5, 0.3)` -> `X(az, 0.42, 0.3)`; in `mk`, add `sleeve: 0.34,` before `root: 1`. Tested in 22 and 23: a torn sleeve that belongs to the dress. Check 24A (bedReach), not tested.

9. **BLOCKING. Shot 22, scene.** With `hair: { len: 1.6 }` the hair covers the whole back: no dress, no holes, no glowing hole (the MUST). Fix: about `len: 0.9`, or the hair pulled over her right shoulder. Tested only at len .5: back and glowing hole are clear, but the cut is too short. Set the length once the new hair is in; b.holes says which holes must stay free.

10. **BLOCKING. Shot 18B, scene.** At the plan's yaw -86 we see only the hollow side: a dark patch, no eye. And Tom's legs lie over her standing foot. Fix: roseHead `yaw: -45`, and draw Rose AFTER Tom. Tested (in combo): eye, hollow and mouth read, she stands over his legs. His boots still end at her root hole (x 900); move Tom 60-80 px left if the picture allows it.

11. MINOR. rose-body.mjs, POSE.hook, 18B. The near arm starts with a round cap drawn on top of the spine, a peg. Fix: `weld: L === "L" ? R.T([S[0] + 14, S[1] - 70]) : null` in `am`. Drawn once without a fault, but not compared close up.

12. MINOR. ug-bodies.mjs / SUPPER, 20. Under the table Nell's gown hangs down to y 1790 as a bell without feet, and Tom has no legs at all. Fix: two boots under her hem and his two trouser legs + boots behind the table leg, or a table cloth down to y 1800. Not tested.

13. MINOR. Lantern glow, 11, 12, 14, scene. The prop's `glow` drawn over Nell dulls her near eye. Fix: glow first, then Nell, then the lantern's svg, then her hands (`withLamp` in combo). Tested.

14. MINOR. legend-ug-plan.mjs, STATE[25].tomClay .6. In lantern light Tom looks tanned, not dead: beside Rose's grey the MUST "is he dead?" is weak. Fix: .6 -> .85, and .8 -> .9 in 27. At 1 (shot 28) the grey reads well; .85 not tested.
