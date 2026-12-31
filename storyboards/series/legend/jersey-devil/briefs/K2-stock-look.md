TASK K2: grow the folklore stock with the Jersey Devil's two people: skin, Mother's cap/face/palette, the girl's linen nightgown, two presets.
stage: design
WHY: Jonny 10 Dec: every new person part goes into stock/ as a slot/preset + README line, never one-off video code.
The girl (~9, the brave twelfth child) and Mother Leeds (worn out, not old, 1735 New Jersey cottage) must read clean on
a phone, in the Lechuza look, and match the Codex art Jonny OK'd.
DESIGN: storyboards/series/legend/jersey-devil/design/DESIGN.md section 3 (the people: SKIN.fair, girl preset
  `girl-linen`, child key `hemLong` only if `nightshirt` ends at the knee, expr `smile` if none; Mother: hair `mobCap`,
  face `worn`, palette `madder`, layer `wool` crossed (ADD layer `shawlCross` only if `wool` cannot cross on the woman),
  preset `mother-mobcap`). Look targets: design/ref/jd-sheet.small.jpg (people row), key-I1.small.jpg, key-I10.small.jpg.
READ: DESIGN.md section 3; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/presets.mjs lines 1-60;
  storyboards/series/legend/FINDINGS-legend.md. More only as grep -n + <= 60-line slices (woman.mjs hair/face slots,
  child.mjs garments + exprs, layers.mjs wool, draw.mjs exprOf).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (APPEND ONLY: never change an existing slot's values: earlier videos must draw byte for byte the same):
  tools/svg2d/lib/folklore/stock/presets.mjs, woman.mjs, child.mjs, layers.mjs, draw.mjs (only for a new expr),
  tools/svg2d/lib/folklore/stock/proof/leeds-look.mjs (NEW proof board with a TIMELINE). Never README.md (report its lines).
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K2 leeds look" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
  K3 (another builder) owns actions.mjs, ACTIONS.md, hold.mjs and proof/leeds-moves.mjs: do not touch them.
CONTRACT: `preset("girl-linen", { owner })`, `preset("mother-mobcap", { owner })` drawn with drawLayered, listed in the
  presets.mjs header; slot values usable on any woman/child.
MACHINE: shared; keep renders small, one at a time.
DONE WHEN:
- proof board: both presets front / 3/4 both sides / profile / back, stand, kneel, sit, walk, turn, lookUp, reachTo;
  girl exprs smile/wide/shout/tremble/tearful, Mother exprs shut/worn calm/tearful/talk; close-ups at k 330.
- sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/stock-leeds-look.jpg
  (network mount: write, re-read ~10 s later); you looked at it once next to the jd-sheet people row and fixed what read wrong.
- node tools/svg2d/slicecheck.mjs <proof> (or armcheck/legcheck --every 0.1 + stock/proof/facecheck.mjs --every 0.1) -> 0,
  or "intended: <why>" per item; node tools/svg2d/lib/folklore/proof/parity.mjs -> all SAME (old videos untouched).
OUT OF SCOPE: new actions (K3), the creature, sets, props, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words + the README lines.
