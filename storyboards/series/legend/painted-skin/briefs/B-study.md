TASK B (set builder B): S1, the study and its courtyard (shots 1-7), with the torn paper window.
WHY: frame 0 is seen through the torn hole in the study's paper window: the hole, the candlelit room behind it and the low
table must read at once on a phone. Shot 6 is the courtyard and the round moon gate with the study window glowing.
DESIGN: storyboards/series/legend/painted-skin/design/DESIGN-SETS.md sections 1, 2 "S1", 3 (candle, ink dishes, scrolls jar,
  brush rest), 4. Look target: design/ref/key-I1.small.jpg (frame 0 as painted) and key-I3.try1.small.jpg (the inside).
READ: DESIGN-SETS.md (whole, 80 lines); STORY.md shot table rows of your shots; tools/svg2d/lib/legend-pskin-look.mjs and
  legend-pskin-world.mjs usage headers (builder A, done: palette, mood, VIEWS, ANCHORS); tools/svg2d/lib/folklore/light.mjs usage
  header (base v2 floorPool / bodyLight / air: lamp, lantern and moon pools under people, faces kept clean);
  tools/svg2d/lib/folklore/sets/bank/README.md (the set bank; reuse before drawing anew). More only as grep -n + <= 60-line slices.
  Reuse: legend-korea.mjs house / jar and legend-hachi.mjs window by grep -n + slices only (paper, lattice, latch, moon).
OWN: tools/svg2d/lib/legend-pskin-study.mjs, storyboards/series/legend/painted-skin/proof/study-bench.mjs.
CONTRACT: usage header; study(view, t, o) and courtyard(view, t, o) -> svg string (1080x1920, no root, defs included);
  separate layers where people stand between (back / mid / front, e.g. the window wall with the ragged hole MASK as its own
  front layer, so Wang's head goes in front of it in shot 1 and the girl behind it in shot 4); the hole edge = torn paper
  fibres 6-9 px; lattice = Chinese ice-crack + square-in-square (not a Japanese grid); candle flame flicker by t (no glow
  gradient); hole(view) -> its outline in screen px so shot builders can place an eye in it. Expose ANCHORS used (table top,
  skin spot, candle, hole centre, moon gate) through the world module's anchor() or your own export.
RULES: Lechuza look (hand-painted, loving detail, lived-in), whole frame sharp (no blur, no depth of field), no grass
  row, nothing brighter than the subject, NO writing anywhere (no characters on signs, charms, scrolls: scrolls show painted
  mountains only), old China without kitsch (no dragons, no red-and-gold everywhere; warm wood, paper, plaster, grey tile).
  Deterministic (hashes, no Math.random, no clock). Colours only from the look module.
WRITE FIRST: your first own file within ~10 tool calls.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip <task>" -- <own>; never push.
MACHINE: shared checkout, other builders commit their own files in parallel; one heavy render at a time.
DONE WHEN: a contact sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/painted-skin/sheets/set-study.jpg
  with every S1 view of the world module (shots 1-7) at t=0 and one later t; looked at once next to key-I1 and fixed what read
  wrong (network mount: write, re-read ~10 s later). node tools/svg2d/precheck.mjs on the bench if it applies.
OUT OF SCOPE: people, the demon, the skin, the brush (builder D's props), shots, sound.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
