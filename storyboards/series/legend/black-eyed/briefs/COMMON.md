# Common rules for every Black-Eyed Children design agent (director, 21 Dec 2026)

- Video: The Black-Eyed Children (USA, one hall on a snow night, about 1995; folklore recipe A: all-code svg2d, Lechuza look).
  Clip dir `C` = storyboards/series/legend/black-eyed (STORY.md v2 = 36 shots, design/DESIGN.md = the numbers; its section 7
  corrects the pictures and wins over them; HANDOFF.md "Must hold").
- **The world is already laid out.** tools/svg2d/lib/legend-bek-world.mjs (BW: plan in cm, camera, 18 named VIEWS, SPOTS, HH,
  leaf()) and tools/svg2d/lib/legend-bek-look.mjs (LB: palette, moods calm / lamp / snow / dark, person tints): READ both
  headers + PLAN + VIEWS. Grey-box picture of every view: /mnt/project-files/videos/folklore-legend/black-eyed/sheets/greybox-views.jpg.
  They are the director's files: import them, never edit them; a number that cannot work = say so in the report.
- Every colour from LB.M / LB.E (sets, props) or the person's colour map (people); a new colour = report it.
- Look: the painted pictures in C/design/ref (storybook folk-art: rich hand-drawn pattern, dark thin outlines, saturated colour,
  warm lamp against blue snow). Aim for THEIR richness: knit rows, wood grain, faded wallpaper leaves, stitched patches.
  Hand-cut tone patches, line weight that swells, wobbly edges. No flat vector blocks, no glossy gradients, no blur, no depth of
  field, no lettering or numbers anywhere, no radial glow, nothing brighter than the subject. SNOW ALWAYS FALLS outside.
- Jonny, 21 Dec: more detail in characters and scenes, fewer glitches, more natural movement. Arms, hands, neck, legs, feet
  never glitched; hands are simple mittens (one silhouette, clear thumb, at most 3-4 short lobes).
- Everybody fully dressed. No blood, no gore, no violence on the children (threat, never harm).
- Deterministic: seeded hashes, no Math.random, no clock. resetIds ONCE per svg document (never per tile: clip ids collide).
- Budget per frame: the whole film frame stays under 700 KB of svg: a set piece at most ~250 KB, a person or prop ~60 KB.
  Lines that come close to the camera clamp their width (no 40 px bars).
- Sheets: JPG, long edge <= 1200 (creative-director 1600) into /mnt/project-files/videos/folklore-legend/black-eyed/sheets/
  (network mount: write, re-read ~10 s later, a new filename for each version you look at). Look at your sheet beside its target
  picture ONCE, fix what reads wrong (one pass).
- Proof boards for the gates live in C/proof/ and export W, H, FPS, TIMELINE, DUR, draw like
  storyboards/series/legend/jorogumo/proof/*.mjs. Gates: node tools/svg2d/limbgate.mjs <board>; headcheck.mjs <board> --fps 12;
  people boards also armcheck.mjs / legcheck.mjs --every 0.1 and lib/folklore/stock/proof/facecheck.mjs --every 0.1. 0 findings or
  "intended: <why>" in the report. Run different gates side by side (at most 2 at once), a check script stays under ~1 minute.
- A piece used by 2+ slices is ONE helper with a complete usage header (imports, every option with default, units, origin, the
  contact points it returns): shot builders read ONLY the header. Its proof draws it over its WHOLE range at 12 fps, every state
  into the state that follows it.
- Playwright: createRequire("/opt/node-tools/")("playwright"), chromium.launch() with no options (see legend-bek-greybox.mjs).
- Machine: 4 cores shared by 6 agents: small renders (270-540 px tiles), one render at a time. Scratch files in your own folder
  /tmp/bek-<task>/.
- COMMIT after the first write and each item: git add <own>; git commit -m "wip <task> black-eyed" -- <own paths>. Never push,
  never git add -A. On .git/index.lock wait 2 s, retry once. Never edit HANDOFF.md, NOTES.md or another agent's file.
- REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 200 words.

## The finer finish (PR #523, merged into this branch 22:47 Berlin): use it
- People: `preset(name, { owner, fine: { light: { from: [x, y], col, a } } })` (stock/fine.mjs header; eyes stay the plain ones, Jonny's pick).
  New hair / garments must draw well WITH fine: true (folds, strands, shoulders); proof both states only if a slot needs it.
- Sets: the finished string goes through `dressSet(svg, LB.M, { map })` (grain, stone, weave by palette key: LB keys are ours, so pass the
  map for wall, door, floor, coats ...) + `lightRoom()`; people throw `castShadow()`; `motes()` for dust, `mist()` outside. The two children's clothes: `dress()`
  (weave on the coats) or fineArt(). Header: tools/svg2d/lib/folklore/finish.mjs; worked example: folklore/proof/fine-board.mjs.
- Do not use A.run seen from the front or back (arms cross over the body; a fix is coming). Lying and hugging poses are unproven with fine: look at them.
- Watch the budgets (700 KB a frame): the finish adds marks; use `max` / `min` options.
