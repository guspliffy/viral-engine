TASK K3: grow the folklore stock with seven actions: holdBoth, rockBundle, handToMouth, child fallBack, headInBed option arm, openArms, lapHold.
stage: design
WHY: Jonny 10 Dec: every new move goes into the stock (action + proof + README line), never one-off video code. In
the Jersey Devil the girl holds a bundle and later a horseshoe in both hands, falls back on the bed when he bursts out;
Mother rocks an empty blanket, puts a hand to her mouth, lifts a hand from the pillow toward the window, kneels with
open arms, and at the end holds his long head in her lap. Limbs must never look weird (Jonny: arms, hands, legs, feet).
DESIGN: storyboards/series/legend/jersey-devil/design/DESIGN.md section 3 ("Stock ADDs" paragraph + the shots table)
  and section 4 (contacts: bundle grips 0.9 hh apart, the horseshoe both mittens on the branches 0.35 apart points up,
  Mother's mitten on the girl's shoulder, the lap). lapHold takes the head as a TARGET point + a head-size so the
  creature (another builder) can be pinned there; draw a plain grey ellipse "head" in your proof.
READ: DESIGN.md sections 3-4; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/ACTIONS.md;
  tools/svg2d/lib/folklore/stock/hold.mjs lines 1-60; storyboards/series/legend/FINDINGS-legend.md. More only as
  grep -n + <= 60-line slices (actions.mjs: how hideFace, kneel, earCup are written; layers.mjs headInBed).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (APPEND ONLY in shared files; never change an existing action's values: earlier videos must draw byte for byte the same):
  tools/svg2d/lib/folklore/stock/actions.mjs, ACTIONS.md, hold.mjs (holdBoth may live here), layers.mjs ONLY for the
  headInBed `arm` option (K2 also appends to layers.mjs: commit only your hunk, re-read before you edit, keep edits small),
  tools/svg2d/lib/folklore/stock/proof/leeds-moves.mjs (NEW proof board with a TIMELINE). Never README.md (report lines).
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K3 leeds moves" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
CONTRACT: actions callable like the other stock actions (actor clips / play()); holdBoth(person, pose, at, prop spec with
  two grips) returns the prop's draw point; every action a usage line in ACTIONS.md with its options and defaults.
  Use the stock child (round/plait/nightshirt/cream) and the stock woman (oval/blouse) in the proof; K2 adds the presets.
MACHINE: shared; keep renders small, one at a time.
DONE WHEN:
- proof board: each action on the right person in front / 3/4 / profile, in and out, and into the action that follows it
  in the story (kneel+holdBoth -> fallBack; sit+rockBundle -> handToMouth; headInBed -> arm up -> down; kneel -> openArms
  -> lapHold), 12 fps.
- sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/stock-leeds-moves.jpg
  (network mount: write, re-read ~10 s later); you looked at it once and fixed what read wrong.
- node tools/svg2d/slicecheck.mjs <proof> (or armcheck/legcheck --every 0.1 + handcheck + stock/proof/facecheck.mjs) -> 0,
  or "intended: <why>" per item; node tools/svg2d/lib/folklore/proof/parity.mjs -> all SAME.
OUT OF SCOPE: presets/slots/exprs (K2), the creature, sets, props, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words + the README lines.
