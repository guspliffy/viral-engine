TASK FC (Fable, the ONE design check): check the combined design sheets against the Codex sheet and keys.
WHY: one look at everything built for the Painted Skin before the board, so the one fix batch fixes the right things.
Jonny's bar: Lechuza-level loving detail, monsters real danger, faces clean, limbs never glitched, sets lived-in.
TARGETS: design/ref/painted-skin-sheet.small.jpg (+ .full.jpg for detail), key-I1.small.jpg, key-I3.try1.small.jpg,
  key-I8.small.jpg, key-I10.small.jpg; design/DESIGN.md (people + demon numbers), design/DESIGN-SETS.md.
SHEETS (all in /mnt/project-files/videos/folklore-legend/painted-skin/sheets/, network mount): creature-lineup, -faces,
  -faces2, -skinWipe, -shake, -slideOff, -allFours, -allFours34, -smoke, -shadow, -skin-flat; stock-slots, stock-presets,
  stock-presets-views, stock-presets-strike; set-lane; set-bedroom, set-bedroom-states; props.
  SKIP set-study: it is being rebuilt right now to match key-I1.
  Read each sheet once (they are <= 1200 px). Also read DIRECTOR-NOTES.md (the director's own notes; include them).
WRITE: storyboards/series/legend/painted-skin/design/FABLE-CHECK.md: first line `DESIGN: PASS` or `FIX <n>`; then at most 15
  numbered items, most visible on a phone first. Each item: sheet + where, what reads wrong, the exact fix in numbers
  (sizes in hh or px, colours as hex, frames), and the OWNER FILE (legend-pskin-creature.mjs / stock/skin.mjs /
  stock/layers.mjs / stock/presets.mjs / stock/man|elder|woman.mjs / legend-pskin-lane.mjs / legend-pskin-bedroom.mjs /
  legend-pskin-props.mjs). Merge the director's notes into items. Never code. Nothing else to write.
COMMIT: git add design/FABLE-CHECK.md; git commit -m "Fable check" -- storyboards/series/legend/painted-skin/design/FABLE-CHECK.md
REPORT: the first line + item titles, <= 120 words.
