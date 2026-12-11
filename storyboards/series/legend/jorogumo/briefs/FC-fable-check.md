TASK FC (Fable, the ONE design check): check the combined Jorōgumo design sheets against the Codex sheet and keys.
WHY: one look at everything built before the board, so the ONE fix batch fixes the right things. Jonny's bar: Lechuza-level
loving detail, the monster real danger and beautiful-wrong, faces clean and LEVEL (no caricature), limbs never glitched,
water always moves, sets lived-in, frame 0 a strong weird image.
TARGETS: design/ref/jorogumo-sheet.full.jpg, key-I1 / key-I6 / key-I10 / key-I13 .small.jpg (+ .full.jpg for detail);
  design/DESIGN.md, design/DESIGN-SETS.md (skim).
SHEETS (/mnt/project-files/videos/folklore-legend/jorogumo/sheets/, network mount): joro-woman, joro-faces, joro-moves (the
  woman, F1); joro-legs, joro-ceiling, joro-shadow, joro-legtip (spider parts, F2); falls-views, falls-motion, falls-motion-rip
  (S1 set); home-views (act 3 home); props, props-hands (sandal, axe, pole); thread-modes, thread-seq, thread-ankle (the thread);
  joro-people, joro-people-b, embrace (stock people + embrace); lie-moves, lie-moves-above, lie-moves-views (lying moves).
  Use the .small.jpg next to a sheet when one exists; for a sheet over 1600 px run `node tools/preview.mjs <img> --max 1600`
  first. Read each sheet once. Also read reports/design-fix-items.md (the director's own notes: MERGE them into your items,
  keep their numbers in the fix text) and reports/design-wave.md (builders' open items).
WRITE: storyboards/series/legend/jorogumo/design/FABLE-CHECK.md: first line `DESIGN: PASS` or `FIX <n>`; then at most 15
  numbered items, most visible on a phone first. Each item: sheet + where, what reads wrong, the exact fix in numbers (sizes in
  hh or px, colours as hex, frames), and the OWNER FILE (cast/jorogumo.mjs / cast/jorogumo-legs.mjs / legend-joro-falls.mjs /
  legend-joro-home.mjs / legend-joro-props.mjs / legend-joro-thread.mjs / stock/embrace.mjs / stock/lie.mjs / stock presets-
  layers-child-man). Never code. Nothing else to write.
COMMIT: git add design/FABLE-CHECK.md; git commit -m "jorogumo: Fable check" -- storyboards/series/legend/jorogumo/design/FABLE-CHECK.md
REPORT: the first line + item titles with owner files, <= 150 words.
