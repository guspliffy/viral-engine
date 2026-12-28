# Nell, last steps: four small jobs, one after the other, each a fresh conversation
Start from `tools/svg2d/lib/legend-gr-nell.mjs` as it stands. Skin, face shape, bow round the neck and the turning head are good now and stay. Each job OWNS one new file and the lines in legend-gr-nell.mjs that call it. Read only the functions named here and the files named here.
After every picture: match.mjs on the job's cuts, look, correct the worst thing. The proof makes the pictures: `legend-gr-nell-proof.mjs`.
Cuts: FACE = design/ref/target-nell-face.jpg (all) · SHOT1 = design/ref/target-nell-shot1.jpg (all) · DOWN = design/ref/s1-nell.jpg 870,0,365,575 · CARPET = design/ref/s1-nell.jpg 775,598,755,420

## H. Hair: `legend-gr-nell-hair.mjs` (replaces buildHair, line 582)
How we do it: `tools/svg2d/lib/folklore/cast/rose-hair.mjs` roots locks along a parting on a real skull and lets them fall by gravity at any roll. Learn the method (its usage block, SKULL, projector, hair "hang" and "lie"); do not copy her locks, Nell is a different woman.
Now: the top is a flat band with a straight dark parting line and a step in the outline; the sides are parallel stripes; the ends are saw teeth, some white. On the carpet the hair hardly spreads and a dark red gap shows at the skull.
Wanted: loose curling waves. Every lock starts at the parting, swings out in an S and ends in ONE soft curl. Locks cross over each other, with near-black gaps between them and two or three fine drawn strands inside each. Four coppers, light only on the crest of a wave. The outline is lively, never smooth, never spiked. White-blue rim only on the edge that faces the set, as one line, never on the tips. Upside down it falls in long curling ends. On the carpet it spreads wide over the floor and partly over the face.
## F. Face: `legend-gr-nell-face.mjs` (drawEye, drawMouth, brows, hollows)
Now: pale blue irises, big flat light patches with hard edges, wide heavy lips. Wanted: grey irises with a fine dark rim, lashes at the outer corner, a small closed mouth with one raised corner, violet hollows that fade into the skin, a breath of rose on the cheeks. No light patch on the forehead.
## R. Ribbon: `legend-gr-nell-ribbon.mjs` (drawSilkBow, drawSilkStrip, drawFloorRibbon)
Now: shiny hard plastic. Wanted: soft matt cloth, #1f5a48 to #123a30, thin at the edge, folds at the knot, two loops of different size, ends that hang and turn. In SHOT1 the long end is no wider than a third of her neck.
## B. Body in shot 1: `legend-gr-nell-body.mjs` (drawCollar, drawDress, drawArm)
Now: a black gap between bodice and sleeve, the arm sits on the body like a separate tube, the neck is too narrow and high. Wanted, as in SHOT1: broad soft shoulders under a wide round collar, a low short neck stump, the sleeve grows out of the shoulder with folds, a rolled cuff at the elbow, a round bust and a narrow waist with three buttons, cloth weave and fold lines.

Finished when match.mjs shows colour under 12 and detail over 80 % on the job's cuts, and nothing is loose, doubled or open in any view of the proof. Last step of every job: ONE read-only helper lists the ten worst differences to the painting; fix those you agree with. After six tries at one step: stop and report the numbers.
