TASK B2 (fix, fresh builder): make the study's frame 0 match key-I1, and warm the interior. One pass.
WHY: frame 0 (shot 1) is the most important image of the video: the viewer must see in 0.3 s a warm candlelit room
through a BIG torn hole, the demon at a low table painting a flat skin. The built set (sheet set-study.jpg) has a small
hole showing a flat grey-lilac wall, no table, a tiny candle at the frame edge: it does not read.
TARGET: design/ref/key-I1.small.jpg (Jonny's look OK). Copy its layout in numbers (1080x1920 frame of s1-hole, t=0):
  - the lattice window fills x 170-1080, y 230-1000 (+-5 %); warm amber paper (#e8b25a-ish, from the look's relief/candle
    side: the candle lights the paper from inside, so the window glows warm even at threat .9) with a small 4-petal
    motif in some squares (painted shapes only, no writing); dark wood lattice, square-in-square + plain grid as key-I1.
  - the torn hole: about 640 x 480 px, centre ~ (560, 640), ragged with curled paper flaps (cream undersides) around it.
  - through the hole: the lit room interior: low table (x 390-650, top y ~700) with two ink dishes (red, black) and a
    candle on a stand at the right (flame ~ (610, 600), a round warm halo disc as a flat painted shape, no gradient blur),
    back wall with a lattice screen + a hanging bamboo blind, a blue-white vase on a shelf at the left. Warm interior colours
    at every threat (re-key `iwall`, `wood`, `floor` threat stops to warm browns: threat ~ #6a4030 / #5a3a2c, never lilac).
    Leave the demon's slot (kneeling at the table's left, head ~ (470, 560)) and the skin's spot on the table empty.
  - outside the window: roof eave across the top (y 120-230) with round tile ends, a red paper lantern hanging at the left
    (~ (80, 320)), the full moon top-left (~ (100, 60), r 50), indigo sky; at the left edge (x 0-170, y 420-720) a glimpse
    of the courtyard: grey roof, round moon gate with a warm lit door; a plum branch with white-pink blossoms top-right;
    peony bushes at the bottom-right; dark wall below the window sill.
  - s1-hole-end (end of the push) and s1-from-inside must agree with the new hole size and position; the other s1 views
    take the warm interior; s1-inside-med and s1-close must show the table/candle/back wall (camera inside the room).
READ: this brief; key-I1.small.jpg; tools/svg2d/lib/legend-pskin-study.mjs (yours to change); tools/svg2d/lib/legend-pskin-look.mjs
  palette lines (grep -n "iwall\|wood\|floor\|candle"); legend-pskin-world.mjs lines 130-145 + 230-240 (s1 views + anchors).
OWN: tools/svg2d/lib/legend-pskin-study.mjs, storyboards/series/legend/painted-skin/proof/study-bench.mjs; in
  legend-pskin-look.mjs ONLY the iwall / wood / floor threat stops and any new study colours; in legend-pskin-world.mjs ONLY
  the s1-* view numbers and s1 anchors (keep their names; the shot spec uses them).
RULES: whole frame sharp, no blur; no writing; deterministic; colours from the look module; keep the layer slots API
  (back / mid / wall / yard / front / light) and PS.hole(view) unchanged in shape.
COMMIT: git add <own>; git commit -m "B2 study fix" -- <own>; never push. Shared checkout.
DONE WHEN: sheets/set-study.jpg redrawn (all s1 views, t 0 + 1.6) at /mnt/project-files/videos/folklore-legend/painted-skin/sheets/
  (network mount: write, re-read ~10 s later) and one side-by-side JPG sheets/study-vs-key.jpg (s1-hole next to key-I1);
  you looked at it once and fixed what read wrong.
REPORT: STATUS / FILES / CHECKS / NOTES / COMMITS, <= 120 words.
