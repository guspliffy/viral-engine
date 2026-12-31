TASK M1: design and code THE BOY AND THE GIRL, once and properly: bodies, clothes, faces, frost, all their moves.
stage: design
You are their designer AND builder: you make the drawing choices DESIGN.md leaves open. The painted sheet has Jonny's OK (21 Dec
22:27); it leads for shape, colour and pattern, DESIGN.md section 7 wins where they differ.
WHY: they are the danger of the whole film and in 22 of 36 shots. Two polite freezing children whose eyes are black from edge to
edge. The fear comes from stillness and from doing things TOGETHER. On a phone the black eyes read within 1 s. Never cute, never
comic, never a zombie. Scariest beats: frame 0 (she lifts her face at the gap), the tilt together (2), his smile after he has
spoken (4), the scream in the window (10), his lips on Mom's words (24), the slow look down in the closet at her face (36).
DESIGN: C/design/DESIGN.md sections 1, 5, 7; C/STORY.md (every row they are in: 1-6, 10, 14-20, 24, 32-36); C/HANDOFF.md "Must hold".
TARGET ART (look at them): C/design/ref/bek-sheet.full.jpg (truth), key-I1.full.jpg, key-I4.full.jpg, key-I5.full.jpg,
key-I9.try2.full.jpg.
READ: C/briefs/COMMON.md; the above; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/stock.mjs lines
1-120; child.mjs lines 1-60; tools/svg2d/lib/folklore/cast/jersey-devil.mjs lines 1-60 (usage-header style);
docs/rules/design-guide.md lines 440-499. More as grep -n + slices.
OWN: tools/svg2d/lib/folklore/cast/black-eyed.mjs, cast/black-eyed-proof.mjs, C/proof/bek-*.mjs.
BASE: the stock child body and limb code (folkFigure / drawStock or its parts), so gates see their heads, arms and legs. Sizes:
boy k = 29.5 cm, girl k = 23.5 cm per hh (BW.HH). DESIGN asks 5.2 / 4.6 heads: use the head size that gives that look. Your own
head, hair, coat, skirt, scarf, boots and bare feet drawings, as rich as the sheet (herringbone rows on the coat, toggles, knit
scarf, flower collar, frost ferns climbing from every hem, snow sitting on hair and shoulders). Skin and clothes take LB.tint /
LB.person for the mood; the eyes are LB.E.black always, with ONE cold glint.
CONTRACT (the shot spec and other builders write against these names; add options freely):
- `BOY`, `GIRL` persons; `drawBek(who, st, at)` -> { back, body, front, svg, pts } ; at = { x, y, k, yaw, on } like drawStock.
  st: { pose, face "still"|"smile"|"plead"|"scream"|"talk", talk 0..1, smile 0..1, glint -1..1, tilt deg, lids 0..1 (only 36),
  frost 0..1, snow 0|1, rim { col, side }, dim 0..1 (dark shape in the closet), only "head" for close-ups }.
  pts (screen px): both hands' grip points, wrists, shoulders L/R, neck, mouth, eyes, lap, hem, feet, crown: the blanket (another
  builder) and hand-holding attach to them.
- moves, each (t, o) -> { st, yaw, x, dur }: stillPair (standing, holding hands, dead still) · tiltPair (both 14 deg to the same
  side in 10 f, no settle) · faceLift (1: she lifts her face, 12 f, from the floor to the gap) · eyesTo (head turns 6 deg, glint
  slides) · palmAir (4: palm flat on nothing above the line, arm at shoulder height, seen from the side; give the palm point) ·
  lateSmile (starts 8 f after the last word) · scream (10: jaw 1.6x down in 8 f, black, no teeth, five ink lines) · curled (14, 15:
  she lies curled on her side in the snow, bare blue feet) · sitStep (19: sitting on the edge, one hand out and closing) · letGo (20:
  the hand opens by itself, smile) · bootsStep (20: his boots step up to the line and stop, low camera) · phoneMime (24: hand at the
  ear, lips from talk 0..1) · blackHand (33: a white hand closes over small fingers from outside) · takeHand + holdHand (28, 36: her
  hand in June's: takes o.at = the grip point, two layers) · leadAway (35: back view, walking hand in hand; the partner is SAM: give
  the free hand's point so Sam's hand meets it) · closetStand (29-36: beside June, dim 1 -> 0) · lookUp36 (her face comes up, black
  eyes meet June's, first and only blink).
- `frost(points, grow 0..1, { seed, scale, curl })` -> svg: one branching fern helper (LB.E.frost / frostS), for hems, fingertips,
  the air pane (4), window handprints (10), June's hand and sleeve (19-21). `handprint(x, y, k, grow, seed, side)` built from it.
  Write frost FIRST and commit it: the props builder and the door builder import it.
DONE WHEN:
- sheets: bek-people.jpg (both: front, 3/4 both sides, profile, back, at k 60 / 140 / 380, lamp / snow / dark), bek-faces.jpg (every
  face at phone size and close), bek-moves.jpg (each move, 8 frames), frost.jpg. You compared them with the painted sheet once at full
  size and fixed what reads wrong (one pass). Three details added out of love named in the report.
- C/proof/bek-moves.mjs: limbgate, armcheck, legcheck, headcheck, facecheck: 0 or intended.
OUT OF SCOPE: the blanket, breath, set, June and Sam, shots. They have NO breath and no idle life: never add any.
