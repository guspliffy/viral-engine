TASK C (set builder C): S2, the market lane at night and grey before dawn (shots 7-10, 22-24, 33-38).
WHY: Wang runs down a lantern lane with a slim figure far behind; the Taoist's stall is where hope is handed over; at dawn a
filthy madman on a rubbish heap and an empty temple door. Lantern pools are the only bright places at night.
DESIGN: storyboards/series/legend/painted-skin/design/DESIGN-SETS.md sections 1, 2 "S2", 4.
READ: DESIGN-SETS.md (whole, 80 lines); STORY.md shot table rows of your shots; tools/svg2d/lib/legend-pskin-look.mjs and
  legend-pskin-world.mjs usage headers (builder A, done: palette, mood, VIEWS, ANCHORS); tools/svg2d/lib/folklore/light.mjs usage
  header (base v2 floorPool / bodyLight / air: lamp, lantern and moon pools under people, faces kept clean);
  tools/svg2d/lib/folklore/sets/bank/README.md (the set bank; reuse before drawing anew). More only as grep -n + <= 60-line slices.
OWN: tools/svg2d/lib/legend-pskin-lane.mjs, storyboards/series/legend/painted-skin/proof/lane-bench.mjs.
CONTRACT: usage header; lane(view, t, o = { dawn: 0..1 }) -> svg string; stall(view, t, o), heap(view, t, o), temple(view, t, o)
  as parts or views; back / mid / front layers where people stand between; red paper lanterns on strings sway a little by t,
  warm pools on the ground (floorPool); charms on the stall = red paper with drawn circles, NO writing; dawn = lanterns out,
  pale slate sky, a mist band; temple doorway dark inside. Expose the ANCHORS used (feet spots, stall table, heap top, temple
  door).
RULES: Lechuza look (hand-painted, loving detail, lived-in), whole frame sharp (no blur, no depth of field), no grass
  row, nothing brighter than the subject, NO writing anywhere (no characters on signs, charms, scrolls: scrolls show painted
  mountains only), old China without kitsch (no dragons, no red-and-gold everywhere; warm wood, paper, plaster, grey tile).
  Deterministic (hashes, no Math.random, no clock). Colours only from the look module.
WRITE FIRST: your first own file within ~10 tool calls.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip <task>" -- <own>; never push.
MACHINE: shared checkout, other builders commit their own files in parallel; one heavy render at a time.
DONE WHEN: a contact sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/painted-skin/sheets/set-lane.jpg
  with every S2 view of the world module, night and dawn; looked at once; fixed what read wrong (network mount: write,
  re-read ~10 s later).
OUT OF SCOPE: people, props in hands (whisk, sword, gourd: builder D), shots, sound.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
