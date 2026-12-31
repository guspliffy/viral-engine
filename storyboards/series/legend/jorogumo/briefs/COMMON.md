# Common rules for every Jorōgumo design-wave agent (director, 11 Dec 2026)

- Video: Jorōgumo, the spider bride (Japan, 1970s, folklore recipe A: all-code svg2d, Lechuza look). Clip dir
  storyboards/series/legend/jorogumo (STORY.md, lines.json, design/DESIGN.md = Fable's numbers, design/DESIGN-SETS.md =
  sets/props/light; DESIGN-SETS counts STORY v1 shot numbers: map by beat; STORY.md v2 numbers win).
- Jonny's look rules: loving hand-made detail; whole frame sharp (no blur, no depth of field); no lettering, no kanji, no
  signs anywhere; no radial glow; nothing brighter than the subject; no cherry blossom, no torii, no lantern kitsch; no gore
  (threat, never harm); WATER ALWAYS MOVES (a still frame of water is a FIX); limbs never glitched (arms, hands, neck, legs,
  feet); simple clean hands (mittens); no caricature (no slit eyes, no buck teeth, no yellow skin).
- Deterministic: seeded hashes only, no Math.random, no clock. resetIds once per svg (never per tile on a sheet: clip ids
  collide and irises/sleeves vanish).
- Sheets: JPG, long edge <= 1200 (Fable 1600), into /mnt/project-files/videos/folklore-legend/jorogumo/sheets/ (network
  mount: write, then re-read ~10 s later). Look at your own sheet ONCE next to its target and fix what reads wrong (one pass).
- Proof boards for the gates export W, H, FPS, TIMELINE, DUR, draw like storyboards/series/legend/silbon/proof/creature-body.mjs.
  Gates: node tools/svg2d/limbgate.mjs <board>; node tools/svg2d/headcheck.mjs <board> --fps 12 (shared pieces); people
  boards also armcheck / legcheck --every 0.1 and tools/svg2d/lib/folklore/stock/proof/facecheck.mjs --every 0.1.
  0 findings, or each written as "intended: <why>" in your report.
- SHARED pieces (used by 2+ slices) are ONE helper with a usage header (imports, every option with its default, units,
  origin, contact points it returns). Shot builders read ONLY that header: make it complete. A shared proof board draws the
  helper over its WHOLE range at 12 fps (every mode/state start to end AND into the state that follows it).
- Machine: 4 cores shared by 8 agents: small renders only (12 fps strips, 540 px tiles), one render at a time per agent.
- COMMIT: after the first write and each item: git add <own>; git commit -m "wip <task> jorogumo" -- <own paths>;
  never push; never git add -A (others commit in the same checkout). On .git/index.lock wait 2 s, retry once.
- Never write HANDOFF.md or NOTES.md, never a README you do not own (report its line), never another agent's file.
- REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 200 words + the README/header line.
