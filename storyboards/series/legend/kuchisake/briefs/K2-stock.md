TASK K2: grow the folklore stock cast with the Kuchisake girl's school look and the grandmother, as reusable stock parts.
WHY: Jonny 10 Dec: every new person part goes into the stock (slots / layers / presets + README line + proof), never
one-off video code, so the next video picks "girl-school" by name. On the phone the girl must read at once as a
Japanese 1979 schoolgirl on her way home (yellow hat, red randoseru), and the grandmother as a warm granny in a kappogi.
DESIGN: storyboards/series/legend/kuchisake/design/DESIGN.md section 2 (lines 53-70: exact makeStock values, add-on
  sizes and colours) + section 3 table (which actions they use). Look target: design/ref/key-I4.small.jpg and
  design/ref/key-I6.small.jpg (the girl as painted).
READ: DESIGN.md lines 53-107; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/presets.mjs (72
  lines, how a preset is written); tools/svg2d/lib/folklore/stock/layers.mjs lines 1-30 and 140-205 (how a layer is
  added: LAYERS, LAYER_ORDER, drawLayered); the 2 images. More only as grep -n + <= 60-line slices (child.mjs garments
  lines 100-146, stock.mjs, elder.mjs).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (only these):
  - tools/svg2d/lib/folklore/stock/layers.mjs: new layers `schoolHat` (yellow dome 0.5 hh, brim 0.12 all round, 1.25 x head
    width, brim edge 0.10 above the brows, bowl hair visible to the jaw), `randoseru` (0.95 x 0.8 x 0.5 hh red box on the
    back with flap, brass clasp, two chest straps; it is BEHIND the body in front/3-4 views and over the back in back
    views, so give drawLayered a back-layer pass if it has none; in a run it bobs 0.04 hh 1 frame behind the trunk),
    `sailorCollar` (white, one navy stripe, 0.3 hh on the shoulders, front and back views), `candyCheek` (0.12 hh bump on
    the screen-side cheek line, only when k is close-up size; o.cheek "left"|"right"|"off").
  - tools/svg2d/lib/folklore/stock/child.mjs: ONLY if the `nightshirt` garment reads as nightwear: add a garment slot
    `school` (navy pinafore-style knee dress on the same skirt rules, no nightwear detail). Appending to slots is allowed;
    never change existing slot values (earlier videos must draw byte for byte the same).
  - tools/svg2d/lib/folklore/stock/presets.mjs: presets `girl-school` (DESIGN 2 girl: child round/bowl/toothgap/school-or-
    nightshirt, navy, white shoes, layers schoolHat randoseru sailorCollar candyCheek) and `granny-kappogi` (DESIGN 2
    grandmother: elder round/bun/lines/dress, moss, grey bun + dark comb, cream apron). If a slot value DESIGN names
    does not exist, take the nearest existing one and say so in ASSUMPTIONS.
  - tools/svg2d/lib/folklore/stock/README.md: one line per new layer / slot / preset under "Grown from videos" (Kuchisake).
  - tools/svg2d/lib/folklore/stock/proof/school.mjs: proof board (TIMELINE): both presets front / 3-4 / profile / back,
    the girl doing stand, run, turn, lookUp, hideFace, reach (ACTIONS.md names), grandmother walk, reach, turn, stand.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K2" -- <own>; never push.
CONTRACT: preset("girl-school", { owner, cheek }) and preset("granny-kappogi", { owner }) drawn with drawLayered;
  the header of presets.mjs lists both like the existing ones.
MACHINE: yours for proof renders and gates.
DONE WHEN:
- proof sheet JPG (long edge <= 1200) at /mnt/project-files/videos/folklore-legend/kuchisake/sheets/stock-school.jpg
  (network mount: write, then re-read ~10 s later); you looked at it once next to key-I4/I6 and fixed what read wrong.
- node tools/svg2d/limbgate.mjs <proof> ; armcheck/legcheck <proof> --every 0.1 ; stock/proof/facecheck.mjs <proof> --every 0.1
  -> 0 findings (hat brim or straps must not cross the face or arms).
- node tools/svg2d/lib/folklore/stock/proof/presets.mjs still draws the old 7 presets unchanged (byte check if it has one).
OUT OF SCOPE: the woman (creature, another builder), sets, props, shots, new actions.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
