TASK K1 (stock builder 1): new stock SLOTS for the Painted Skin cast: hair, an elder face, a man garment, one expression.
WHY: Jonny 10 Dec: every new person part goes into the stock (slot / layer / preset + README line + proof), never one-off
video code, so a later video picks "topknot" or "robe" by name. On the phone: a young Chinese scholar (topknot, ankle
robe), a Taoist elder who reads as a MAN (topknot, long white beard), a madman (wild hair), a girl with two hair loops.
No caricature: no slit eyes, no queue, no conical hats.
DESIGN: storyboards/series/legend/painted-skin/design/DESIGN.md section 3 (the table + "NEW in stock/" paragraph) and
  section 2 "Girl, worn" (hair loops). Look target: design/ref/painted-skin-sheet.small.jpg, key-I1.small.jpg, key-I8.small.jpg.
READ: DESIGN.md sections 2-3; tools/svg2d/lib/folklore/stock/README.md; the slot tables of
  tools/svg2d/lib/folklore/stock/man.mjs, elder.mjs, woman.mjs (grep -n "SLOTS\|hair\|garment\|expr" first, then
  <= 60-line slices). Nothing else unless a slice points you there.
WRITE FIRST: your first own file within ~10 tool calls.
OWN (only these): tools/svg2d/lib/folklore/stock/man.mjs (hair `topknot` with a cloth wrap key `wrap`, hair `wild`,
  garment `robe`), elder.mjs (hair `topknot`, face `longbeard`, garment `robe` if the elder has its own garment table,
  else make the man's robe reachable from the elder the way existing shared garments are), woman.mjs (hair `loops`,
  expression `shut`), stock/proof/slots-pskin.mjs (proof board with TIMELINE).
  APPEND only: never change existing slot values (earlier videos must draw byte for byte the same). Never README.md
  (report your lines), presets.mjs, layers.mjs, actions.mjs (another builder owns them in parallel).
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K1" -- <own>; never push.
CONTRACT: makeStock("man", { hair: "topknot", hairColor, wrap, garment: "robe", ... }), ("man", { hair: "wild" }),
  ("elder", { hair: "topknot", face: "longbeard", garment: "robe" }), ("woman", { hair: "loops" }), expr "shut" on the
  woman (eyes closed, inner brows up, 2 tears). Every slot draws in all stock views (front, 3/4, profile, back) and in
  every stock action (ACTIONS.md) without hair or sleeves crossing the face or the arms.
MACHINE: shared checkout, other builders commit in parallel; one heavy render at a time.
DONE WHEN:
- proof sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/painted-skin/sheets/stock-slots.jpg:
  each new slot in 4 views + walk / reach / turn frames; looked at once next to the sheet; fixed what read wrong.
- node tools/svg2d/limbgate.mjs <proof> ; armcheck/legcheck <proof> --every 0.1 ; stock/proof/facecheck.mjs <proof> --every 0.1 -> 0.
- node tools/svg2d/lib/folklore/stock/proof/presets.mjs (or the stock byte check if there is one) unchanged for old presets.
OUT OF SCOPE: presets, layers, the demon, sets, props, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words + README lines.
