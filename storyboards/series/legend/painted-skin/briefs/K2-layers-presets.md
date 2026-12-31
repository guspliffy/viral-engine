TASK K2 (stock builder 2): new stock LAYERS, the `strike` action and the six Painted Skin PRESETS.
WHY: Jonny 10 Dec: every new person part goes into the stock (slot / layer / preset + README line + proof), so a later
video picks "taoist-grey" by name. On the phone: a Chinese scholar, his wife, a Taoist elder (reads as a MAN), a filthy
madman, the demon's girl skin and old-servant skin. No caricature. No writing on anything.
DESIGN: storyboards/series/legend/painted-skin/design/DESIGN.md section 2 ("Girl, worn", "Old woman, worn": exact
  colours, splitCorner and greenWrist numbers) and section 3 (table + "NEW in stock/"). Target art:
  design/ref/painted-skin-sheet.small.jpg, key-I1.small.jpg, key-I8.small.jpg, key-I10.small.jpg.
READ: DESIGN.md sections 2-3; tools/svg2d/lib/folklore/stock/README.md; presets.mjs (how a preset is written);
  layers.mjs lines 1-40 + grep -n "LAYERS\|LAYER_ORDER\|BACK_LAYERS\|drawLayered"; actions.mjs + ACTIONS.md by grep -n
  for an existing two-part action to copy (e.g. a reach or hit). More only as <= 60-line slices.
WRITE FIRST: your first own file within ~10 tool calls.
OWN (only these): tools/svg2d/lib/folklore/stock/layers.mjs (layers crossCollar, hairPin, beltGourd, backSword (BACK_LAYERS),
  rags, splitCorner (pose.split 0..1), greenWrist (pose.sleeveBack 0..1)), actions.mjs + ACTIONS.md (action `strike`:
  man + elder, a stick or sword overhead to forward, 6 f down, 2 f hold, a seated variant; the prop goes in the hand
  through stock/hold.mjs holdProp if present), presets.mjs (presets girl-loops, servant-brown, scholar-blue, wife-pine,
  taoist-grey, beggar-rags), stock/proof/presets-pskin.mjs (proof board with TIMELINE).
  APPEND only: existing layers, actions and presets draw byte for byte the same.
  PARALLEL: builder K1 adds the slots hair topknot / loops / wild, face longbeard, garment robe, expr shut right now in
  man/elder/woman.mjs. Build the layers and strike first, the presets last; if a slot is still missing then, use the
  nearest existing value, say so in ASSUMPTIONS, and leave a TODO line in the preset. Never touch man/elder/woman.mjs.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K2" -- <own>; never push.
CONTRACT: preset(name, { owner }) for the six, drawn with drawLayered; the header of presets.mjs lists them; splitCorner
  and greenWrist read pose.split / pose.sleeveBack and sizes from DESIGN 2 (tear 90 px+ long, teeth 28 px+ at shot-5 size;
  wrist 300 px+ wide at shot-26 size).
MACHINE: shared checkout, other builders commit in parallel; one heavy render at a time.
DONE WHEN:
- proof sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/painted-skin/sheets/stock-presets.jpg:
  LINE-UP FIRST (all six + the stock woman, front + 3/4; the Taoist must read as a man), then each preset in 4 views,
  strike standing + seated (6 frames), splitCorner 0 -> 1 close-up, greenWrist 0 -> 1 close-up. Looked at once next to
  the sheet and keys; fixed what read wrong.
- node tools/svg2d/limbgate.mjs <proof> ; armcheck/legcheck <proof> --every 0.1 ; stock/proof/facecheck.mjs <proof> --every 0.1 -> 0
  (collars, sword, gourd, rags never cross the face or the arms).
- old presets unchanged (stock/proof/presets.mjs or the stock byte check).
OUT OF SCOPE: slots (K1), the demon and skinCloth (Fable), sets, props other than layers, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words + README lines.
