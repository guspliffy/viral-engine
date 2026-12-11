TASK K4: grow the bank set `rawhead-room` for the Jersey Devil: 11 new views, the storm window, a shutter with slat light, and an insert hook for set parts.
stage: design
WHY: the whole video plays in ONE reused room (the Rawhead cottage) seen from new angles, through one storm night. The
window must sell the storm (rain on 4 small panes, lightning, pines outside) and later, shut, throw cold slat bands
that are the only light once the fire is out. Never an empty black field (night luminance mean 22 %+).
DESIGN: storyboards/series/legend/jersey-devil/design/DESIGN-SETS.md sections 0, 1 (light timeline), 2 (views table +
  staging marks), 3 items 3 and 5 (window + shutter + rain + lightning, slat bands), 4 (overrides: window glass 60 x 55,
  4 panes). Targets: design/ref/key-I1.small.jpg (JD-BED: girl on the bed W end, Mother's head on the pillow, the big wall
  left of the window free for the shadow, hearth glow at the right edge) and key-I5.small.jpg (JD-WINDOW: the small window
  beside the pillow, his face fills two panes). Write each TARGET as numbers in the view's comment (what sits where in
  1080x1920) and look at your frame beside the key once.
READ: DESIGN-SETS.md; tools/svg2d/lib/folklore/sets/bank/rawhead.mjs (whole, 103 lines); tools/svg2d/lib/folklore/sets/README.md;
  storyboards/series/legend/FINDINGS-legend.md. More only as grep -n + <= 60-line slices (legend-rawhead-sets.mjs VIEWS,
  cam(), windowS(), room(); legend-rawhead-look.mjs LK.mood / LT).
WRITE FIRST: your first own file within ~10 tool calls.
OWN: tools/svg2d/lib/folklore/sets/bank/rawhead.mjs (APPEND: the old 12 views draw byte for byte the same; new views go in
  a JD_VIEWS table on the same plan and camera model; the old rawhead video libs are NOT yours: never edit
  legend-rawhead-*.mjs); tools/svg2d/lib/folklore/sets/parts/storm.mjs (NEW: rain streaks on the panes, a 3-frame
  white-violet lightning flash through the panes and the slats, a far pine silhouette through the panes, the inside
  wooden shutter hinged W with 5 slats and 1 cm gaps, `shutter` 0 open .. 1 shut, and the slat bands of cold moonlight
  on bed + floor + walls as a projected mask from the window plane); storyboards/series/legend/jersey-devil/proof/room-views.mjs
  (NEW proof board: every new view at 3 times of the light timeline). Never README.md (report its line).
  Add these bank draw options (default off = old drawing): `storm` 0..1, `flash` 0..1, `shutter` 0..1, `slat` 0..1,
  `fire` already exists, plus `o.insert = (cam, T) => svg` drawn AFTER the room + furniture and BEFORE LK.grade/vignette/grain
  (so hearth/door parts that another builder writes can be inserted in the grade), and `s.cam(view, p)` returning the view's
  camera (project / depth) so parts and people can be placed in plan cm. A people-spot list per new view (the staging marks).
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K4 room views" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
CONTRACT: usage header of rawhead.mjs updated: the new view names (JD-BED, JD-MOTHER, JD-BUNDLE, JD-HEARTH, JD-FLOOR, JD-DOOR,
  JD-DOOR-REV, JD-GAP, JD-WINDOW, JD-ROOM, JD-LAP), the new options, insert hook, cam(). Camera numbers in DESIGN-SETS are
  starting points: move a camera only as far as needed to get the target framing, and write the final numbers.
MACHINE: shared; keep renders small, one at a time.
DONE WHEN:
- sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/set-room-views.jpg: 11 views x
  (fire low / storm flash / shutter shut slats), (network mount: write, re-read ~10 s later); JD-BED and JD-WINDOW beside their keys once.
- every view: mean luminance >= 22 % (say the numbers), nothing important cut by the frame edge.
- node tools/svg2d/lib/folklore/proof/parity.mjs -> all SAME; node tools/svg2d/lib/folklore/sets/bank/sheet.mjs still draws.
OUT OF SCOPE: hearth states, door hardware, horseshoe, props (K5), people, creature, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words + the README line.
