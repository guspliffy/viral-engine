TASK X<n> (the ONE design fix batch, fresh agent): fix your numbered items of design/FABLE-CHECK.md, once.
WHY: Fable checked every design sheet against the Codex sheet and keys (Jonny's look OK). These items are what reads wrong on
a phone. There is no second check round: do each item properly the first time.
READ: design/FABLE-CHECK.md (your items only, they hold the numbers and colours); the target images they name in design/ref/;
  your owner files' usage headers + grep -n + <= 80-line slices. Nothing else.
OWN: only the owner files your items name (listed in your spawn prompt) + their proof/bench files. Other agents fix other
  files in parallel in the same checkout: commit with `git commit -m "X<n> fix" -- <your files>`; never push.
KEEP THE API: the shot spec is written against the current usage headers. Do not rename or remove exports, options, views,
  anchors or layer slots; add new options with defaults that keep old calls working. Update the header if you add any.
  Stock files: append-only for earlier videos (old presets / slots draw byte for byte the same; run the stock byte check
  or proof/presets.mjs).
DONE WHEN: each item fixed; the sheets your items name re-made at the same path in
  /mnt/project-files/videos/folklore-legend/painted-skin/sheets/ (network mount: write, re-read ~10 s later); you looked at
  each once next to its target; the gates on your proof boards (limbgate, armcheck/legcheck --every 0.1, facecheck) no
  worse than before.
REPORT: STATUS / per item: fixed or not (why) / FILES / CHECKS / COMMITS, <= 150 words.
