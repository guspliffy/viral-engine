TASK K4b: make JD-BED and JD-WINDOW match their key images (framing, dressing, warm fire light), move the pillow, and wire K5's hearth + door parts into the bank options.
stage: design
WHY: Jonny OK'd the look on key-I1 and key-I5; the first build of these views is far emptier (a box bed at one edge, empty
violet floor, no fire light). Frame 0 must be a full, warm, loved cottage with a big lit wall for the shadow.
DIRECTOR DECISIONS (do not change):
- MIRROR: the board mirrors the whole picture of every shot (svg group matrix(-1 0 0 1 1080 0), captions not mirrored),
  so on screen W is LEFT and the hearth is on the RIGHT, like the keys. All TARGET numbers below are FINAL (mirrored)
  screen px in 1080x1920; raw px = 1080 - x. Your proof sheets show the frames MIRRORED, beside the keys.
- PILLOW at the bed's W end: Mother's head at plan (325, 362, 36) (under the window side); the girl kneels on the bed's
  E end at (440, 352, 36), nearer the fire. Update the marks of every JD view that has them. If the bank draws the pillow
  at the E end, add an option (pillow "W") to the bank draw and use it in all JD views.
- Fire light: a warm painted light shape on the S wall + quilt + floor from FIRE_AT (2-3 flat bands, Lechuza style,
  NOT a radial gradient), strength by `fire`; at fire 0.45 the wall behind the bed reads gold/ochre so a violet
  shadow on it reads hard. Use K5's hearth() light value and light.mjs floorPool.
TARGETS (final px):
- JD-BED (key design/ref/key-I1.full.jpg): beams + herb bunches y 0-150 (herbs visible, 4-6 bunches); the S wall lit warm
  x 100-900 y 150-820 free for the shadow; window (small, storm) x 20-160 y 400-580; the bed (patchwork quilt, wooden
  frame) spans x 40-760, quilt top y 960-1040, bed front to y 1160; Mother's head on the pillow ~ (230, 950); the girl
  kneeling, head ~ (560, 900), k ~ 110; hearth + fire x 800-1080 y 700-1150 (flame visible, bright); rocking chair with
  its shawl bottom-left x 0-300 y 1200-1560 (chair ON); rag rug y 1330-1600 centre; dresser/plates bottom-right
  x 800-1080 y 1150-1650 if the plan allows (else the stool + jug there). Push 880-940 stays.
- JD-WINDOW (key design/ref/key-I5.full.jpg): window big upper middle x 300-760 y 260-640 (4 panes, his face fills two),
  shutter open at its side; Mother's head on the pillow just below the window x 330-560 y 640-900, quilt to y 1150;
  herbs on the beam above y 0-200; hearth stones at the right edge x 900-1080; rug/chair low left optional.
- Every other JD view: same pillow/girl marks; no view may show an empty floor over 40 % of the frame (say the numbers).
WIRE (you own the bank file now): bank options `hearthState` (K5's hearth() replaces RF.hearth in JD views: fire level,
  embers, flare, wet, ashBurst, soot, dust), `doorBar` + `shoe` + `bow` + `gapLight` (K5's doorHardware on the yard door),
  `pillow`; drawn inside the grade (your insert hook). Old 12 views byte for byte the same.
READ: design/ref/key-I1.full.jpg, key-I5.full.jpg (once each); tools/svg2d/lib/folklore/sets/bank/rawhead.mjs (whole);
  tools/svg2d/lib/folklore/sets/parts/hearth.mjs + door.mjs (usage headers, first 40 lines); storyboards/series/legend/
  FINDINGS-legend.md. More only as grep -n + <= 60-line slices (legend-rawhead-furniture*.mjs bed/chair/dresser/rug signatures).
WRITE FIRST: your first own write within ~10 tool calls.
OWN: tools/svg2d/lib/folklore/sets/bank/rawhead.mjs, tools/svg2d/lib/folklore/sets/parts/storm.mjs,
  storyboards/series/legend/jersey-devil/proof/room-views.mjs. Never the legend-rawhead-*.mjs video libs, never README.md.
  If furniture can only be drawn at its Rawhead plan spot, move the CAMERA first; a piece may be drawn a second time at a
  view-local spot only through its own draw function with a translated plan point (say which in the report).
COMMIT: git add <own>; git commit -m "wip K4b room keys" -- <own>; never push (shared checkout: other builders commit too).
DONE WHEN:
- /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/set-room-keys-v2.jpg: JD-BED (fire .45, storm) and JD-WINDOW
  (embers .3, flash) MIRRORED beside key-I1 / key-I5, plus all 11 views mirrored at fire .45 (long edge <= 1200; network
  mount: write, re-read ~10 s later); you looked once and fixed what read wrong (one pass).
- the TARGET numbers met within ~60 px (list them measured); mean luminance >= 22 % every view.
- node tools/svg2d/lib/folklore/proof/parity.mjs -> all SAME; bank/sheet.mjs draws.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
