# Design fix batch (ONE batch after the one Fable check; director, 11 Dec 2026)

You are a FRESH fixer for ONE owner file group. Your items are the numbered items of design/FABLE-CHECK.md named in your
prompt: do exactly what each says, with its numbers. Nothing else changes (contracts/exports keep their names; add options
freely; other agents fix other files at the same time). Rules: briefs/COMMON.md (read it). Your file's own usage header is your
map; read the code as grep -n + <= 60-line slices.
- After the fix: re-run YOUR proof board(s) (the ones your file's original builder made: listed in reports/design-wave.md) and
  their gates (limbgate; headcheck --fps 12 for shared pieces; people: armcheck / legcheck / facecheck --every 0.1) -> 0 or
  "intended: <why>" lines in the board's .limb-warns.txt; re-make your sheet(s) under a NEW name <sheet>-fix.jpg in
  /mnt/project-files/videos/folklore-legend/jorogumo/sheets/ (Read caches by path), look at it ONCE next to the target key /
  the check item, fix what still reads wrong (one pass).
- Stock files: node tools/svg2d/lib/folklore/proof/parity.mjs must still pass (old videos unchanged).
- Update your file's usage header where an option or number changed.
- COMMIT: git add <own>; git commit -m "fix <items> jorogumo" -- <own paths>; never push; never git add -A.
- REPORT per item: DONE / OPEN (why) + the sheet path + gates, <= 150 words, + LEARNED bullets.
