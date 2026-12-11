TASK K2: grow the folklore stock cast with the El Silbón girl and grandmother looks, as reusable stock parts.
WHY: Jonny 10 Dec: every new person part goes into the stock (slots / layers / presets / exprs + README line + proof), never
one-off video code, so the next video picks "girl-llano" by name. On the phone the girl (9) must read at once as a Venezuelan
llanos girl (straw hat, white blouse with ochre dots, faded teal skirt, one braid, bare feet), the grandmother as a warm
abuela in a dark blue shawl and a long plum skirt-dress, grey bun.
DESIGN: storyboards/series/legend/silbon/design/DESIGN.md section 2 (exact makeStock values, sizes, colours) and the "New
  stock" lines of section 3 for the exprs `whistle` and `tearful`. Look target: design/ref/silbon-sheet.small.jpg (top row:
  girl front, grandma front, girl back with the hat on her back) and design/ref/key-I1.small.jpg, key-I9.small.jpg.
READ: DESIGN.md section 2 + the two expr lines; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/presets.mjs;
  tools/svg2d/lib/folklore/stock/layers.mjs lines 1-40 (LAYERS, LAYER_ORDER) + grep -n schoolHat (the last hat layer added,
  copy its pattern); the images. More only as grep -n + <= 60-line slices (child.mjs garments, elder.mjs, draw.mjs exprOf + eyeSvg,
  stock.mjs SKIN).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (append only; never change an existing slot, layer, preset or expr value: earlier videos must draw byte for byte the same):
  - tools/svg2d/lib/folklore/stock/layers.mjs: layer `strawHat` (DESIGN 2; o.hat "on" | "back"; on: brim edge 0.10 above the
    brows, never over the eyes; back: between the shoulder blades, crown out, string a V on the chest; in front/3-4 views the
    back hat is behind the body).
  - tools/svg2d/lib/folklore/stock/child.mjs: garment slot `blusa` + palette `llano` (DESIGN 2).
  - tools/svg2d/lib/folklore/stock/stock.mjs: `SKIN.warmTan` only.
  - tools/svg2d/lib/folklore/stock/draw.mjs: exprs `whistle` (ring mouth, works with the talk driver: talk 0 = ring 0.07) and
    `tearful` (inner brows +0.05, lower-lid shine #dfe9f5, small down mouth) appended to the expr table only.
  - tools/svg2d/lib/folklore/stock/presets.mjs: presets `girl-llano` and `abuela-shawl` (DESIGN 2; a missing slot value = take
    the nearest existing one and say so in ASSUMPTIONS).
  - tools/svg2d/lib/folklore/stock/README.md: one line per new layer / slot / palette / skin / expr / preset in an "El Silbón
    (11 Dec)" block under "Grown from videos". Another builder (K3) adds its lines in the same block: append, never rewrite.
  - tools/svg2d/lib/folklore/stock/proof/llano.mjs: proof board (TIMELINE): both presets front / 3-4 / profile / back, hat on and
    back, the girl doing stand, run, turn, lookUp, kneel, hideFace, reach, expr whistle + tearful close-up (head >= 300 px), the
    grandmother walk, reach, turn, stand, close-up smile + tearful.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K2 silbon" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
CONTRACT: preset("girl-llano", { owner, hat }) and preset("abuela-shawl", { owner }) drawn with drawLayered; the header of
  presets.mjs lists both like the existing ones.
MACHINE: shared; keep renders small, one at a time.
DONE WHEN:
- proof sheet JPG (long edge <= 1200) at /mnt/project-files/videos/folklore-legend/silbon/sheets/stock-llano.jpg (network mount:
  write, then re-read ~10 s later); you looked at it once next to the sheet's top row and fixed what read wrong.
- node tools/svg2d/limbgate.mjs <proof> ; armcheck / legcheck <proof> --every 0.1 ; stock/proof/facecheck.mjs <proof> --every 0.1
  -> 0 findings (hat brim must not cross the eyes; the string must not cross the face).
- node tools/svg2d/lib/folklore/stock/proof/presets.mjs still draws the old presets unchanged (byte check if it has one).
OUT OF SCOPE: actions (K3 adds earCup, crawl, hammockSit, hammockLie, the hammock), the creature, sets, props, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
