TASK X2: the ONE design fix batch for the Jersey Devil's people: Fable check items 4 (mobCap), 7 (worn), 10 (lapHold), 14 (openArms).
You are a FRESH builder: read only what is named.
ITEMS: storyboards/series/legend/jersey-devil/design/FABLE-CHECK.md items 4, 7, 10, 14 (WHAT / WHY / HOW in numbers) + its "Keep:" list.
READ: FABLE-CHECK.md (those items + Keep); storyboards/series/legend/FINDINGS-legend.md (K2 + K3 lines); tools/svg2d/lib/folklore/stock/
  woman.mjs, actions.mjs only as grep -n (mobCap, worn, lapHold, openArms) + <= 60-line slices; the sheets stock-leeds-look.jpg and
  stock-leeds-moves.jpg (/mnt/project-files/videos/folklore-legend/jersey-devil/sheets/, long edge <= 1200).
OWN: tools/svg2d/lib/folklore/stock/woman.mjs, draw.mjs (only the worn face if it lives there), actions.mjs (lapHold, openArms only),
  stock/proof/leeds-look.mjs, stock/proof/leeds-moves.mjs (+ its .limb-warns.txt). APPEND-ONLY rule: earlier videos byte-identical.
COMMIT: git add <own>; git commit -m "X2 stock fixes" -- <own>; never push (shared checkout).
DONE WHEN: each item PASS or OPEN (with why); stock-leeds-look.jpg + stock-leeds-moves.jpg re-made at the same paths (network mount:
  re-read ~10 s later), looked at once; slicecheck / armcheck / facecheck on both proofs -> no new findings; parity.mjs -> all SAME.
REPORT: STATUS / per item PASS|OPEN / FILES / CHECKS / COMMITS / LEARNED, at most 120 words.
