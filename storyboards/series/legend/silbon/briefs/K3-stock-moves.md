TASK K3: grow the folklore stock with four actions and a hammock: earCup, crawl, hammockSit, hammockLie, prop hammock(a, b, load).
WHY: Jonny 10 Dec: every new move goes into the stock (action + proof + README line), never one-off video code. In El Silbón
the girl sits and lies in a llanos hammock (chinchorro), crawls across the floor pushing a tin plate, and the hard-of-hearing
grandmother cups her hand to her ear again and again (her ear is the story). They must read clean on a phone: the sitter
sits IN the cloth (no floating, no sinking), limbs never weird (Jonny: arms, hands, legs, feet).
DESIGN: storyboards/series/legend/silbon/design/DESIGN.md section 3: the "New stock" lines (earCup, crawl, hammockSit,
  hammockLie) and the whole "Hammock contact" paragraph (cloth curve, dent, edges over hips, seat heights, swing as one,
  leaving). Look target: design/ref/key-I1.small.jpg (girl sitting sideways in the hammock), key-I5.small.jpg and
  key-I9.small.jpg (grandma lying, girl beside). Hammock colours: DESIGN-SETS.md section 2 rows hamGirl / hamGran (calm column),
  woven diamond band + fringe like the sheet.
READ: DESIGN.md section 3; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/ACTIONS.md;
  tools/svg2d/lib/folklore/stock/actions.mjs (grep -n for how hideFace and kneel are written, then <= 80-line slices);
  tools/svg2d/lib/folklore/stock/hold.mjs lines 1-40 (reachTo, for the crawl's hand on the plate rim);
  tools/svg2d/lib/folklore/stock/feet.mjs header (foot lock). More only as grep -n + <= 60-line slices.
WRITE FIRST: your first own file within ~10 tool calls.
OWN (append only in shared files; never change an existing action's values: earlier videos must draw byte for byte the same):
  - tools/svg2d/lib/folklore/stock/actions.mjs: actions `earCup` (any person; one arm on hideFace's path, mitten behind the
    ear, palm forward, head roll 8, lean 4; in, hold, out) and `crawl` (child, profile only; trunk level at 1.5 hh, near arm
    straight with its hand on a given point (the plate rim), 20 f cycle, 0.5 hh a cycle, skirt covers the hips, knees and
    hands foot-locked while planted).
  - tools/svg2d/lib/folklore/stock/ACTIONS.md: their lines.
  - tools/svg2d/lib/folklore/stock/hammock.mjs (NEW): hammock(a, b, load) prop (cloth curve, dent, near/far edge draw order
    split into back + front svg so a sitter goes between, ropes to two anchors, sway as one with the sitter, empty swing on
    leaving) + poses hammockSit (sideways, legs dangling, near hand on the edge; seat height a parameter: girl 1.9 hh feet
    off the floor, adult knee height feet flat) and hammockLie (head + shoulders + one arm on the curve, body a bump under
    the cloth, 35 deg) that return { pose, at } for drawStock so the pelvis sits ON the curve.
  - tools/svg2d/lib/folklore/stock/README.md: one line each in the "El Silbón (11 Dec)" block under "Grown from videos"
    (K2 writes the block too: append, never rewrite).
  - tools/svg2d/lib/folklore/stock/proof/hammock.mjs + proof/crawl.mjs: proof boards (TIMELINE): stock child + stock elder in
    hammockSit (3/4 and side), hammockLie, getting off (dent out in 8 f, empty swing dies over 45 f), earCup front / 3-4 / profile
    on child + elder, crawl 2 cycles pushing a plate (draw a plain grey ellipse plate; the real plate is a set prop).
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K3 silbon" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
CONTRACT: usage header at the top of hammock.mjs; actions callable like the other stock actions (actor clips / play()).
MACHINE: shared; keep renders small, one at a time.
DONE WHEN:
- sheets JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/silbon/sheets/stock-hammock.jpg and stock-crawl.jpg
  (network mount: write, then re-read ~10 s later); you looked at each once next to key-I1 / key-I9 and fixed what read wrong.
- on each proof: node tools/svg2d/limbgate.mjs <proof> ; armcheck / legcheck <proof> --every 0.1 ; stock/proof/facecheck.mjs <proof>
  --every 0.1 -> 0 findings, or "intended: <why>" per item (cloth over the thighs is intended; say how the gate sees it).
- If crawl cannot pass clean, say so: the fallback (Fable) is cropping that shot above her waist; do not fake it.
OUT OF SCOPE: new presets / garments / exprs (K2), the creature, sets, other props, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
