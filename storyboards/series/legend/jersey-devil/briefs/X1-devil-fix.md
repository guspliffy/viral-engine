TASK X1: the ONE design fix batch for the Jersey Devil creature + blanket: Fable check items 1, 2, 3, 5, 6, 8, 9, 11, 13, 15.
jonny-ok: Fable builds the creature ("Fable 5.2 builds (codes) every monster itself, once and properly", Jonny 10 Dec 2026, project rule)
You are a FRESH Fable builder: read only what is named. The creature file was coded by Fable earlier today; you fix it, you do not rewrite it.
ITEMS: storyboards/series/legend/jersey-devil/design/FABLE-CHECK.md items 1, 2, 3, 5, 6, 8, 9, 11, 13, 15 (WHAT / WHY / HOW in numbers).
  Read the whole file once (the "Keep:" list at the end applies to you).
READ: FABLE-CHECK.md; tools/svg2d/lib/folklore/cast/jersey-devil.mjs (usage header whole; the rest as grep -n + slices of what each item
  touches); the sheets the items name (in /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/, long edge <= 1200) and
  design/ref/jd-sheet.full.jpg once. storyboards/series/legend/FINDINGS-legend.md (the K1 line).
OWN: tools/svg2d/lib/folklore/cast/jersey-devil.mjs, cast/jersey-devil-proof.mjs, storyboards/series/legend/jersey-devil/proof/devil-*.mjs.
  The usage header must stay true (API names unchanged unless an item says otherwise; say any change in the report).
COMMIT: git add <own>; git commit -m "X1 devil fixes" -- <own>; never push (shared checkout: other builders commit too).
DONE WHEN: each item PASS or OPEN (with why) in your report; the sheets the items touch re-made at the same paths (network mount: re-read
  ~10 s later), looked at once; slicecheck on proof/devil-a/b/c -> no NEW finding beyond the intended ones listed in FINDINGS (K1 line).
REPORT: STATUS / per item PASS|OPEN / FILES / CHECKS / COMMITS / LEARNED, at most 150 words.
