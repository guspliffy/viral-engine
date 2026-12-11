TASK D (set builder D): S3, the bedroom (shots 11-21, 25-33, 39-44), and the props of DESIGN-SETS section 3.
WHY: most of the horror happens on the bedroom's moonlit paper door and the paper screen beside the bed (shadows), and the
last shot is at the dressing table with the bronze mirror. The props carry the story: the jade brush (frame 0 to the last
shot), the horse-tail whisk (whole, torn, floating strands), the wooden sword, the gourd, the oil lamp + candle.
DESIGN: storyboards/series/legend/painted-skin/design/DESIGN-SETS.md sections 1, 2 "S3", 3, 4. Look target:
  design/ref/key-I8.small.jpg (the heart in silhouette on the screen) and key-I10.small.jpg (the room in the fight).
READ: DESIGN-SETS.md (whole, 80 lines); STORY.md shot table rows of your shots; tools/svg2d/lib/legend-pskin-look.mjs and
  legend-pskin-world.mjs usage headers (builder A, done: palette, mood, VIEWS, ANCHORS); tools/svg2d/lib/folklore/light.mjs usage
  header (base v2 floorPool / bodyLight / air: lamp, lantern and moon pools under people, faces kept clean);
  tools/svg2d/lib/folklore/sets/bank/README.md (the set bank; reuse before drawing anew). More only as grep -n + <= 60-line slices.
  Reuse: the set bank's kuchisake-home (paper door, doorGlow, paperShadow, gapSliver; its bank file shows the options) and
  tools/svg2d/lib/legend-kuchi-home.mjs by grep -n + slices: re-dress it as a Chinese room (lattice = ice-crack / square-in-square).
OWN: tools/svg2d/lib/legend-pskin-bedroom.mjs, tools/svg2d/lib/legend-pskin-props.mjs,
  storyboards/series/legend/painted-skin/proof/bedroom-bench.mjs, storyboards/series/legend/painted-skin/proof/props-bench.mjs.
CONTRACT: usage header in each file. bedroom(view, t, o = { lamp: 0..1, candle: 0..1, door: 0..1 open, dawn: 0..1 }) -> svg
  string with back / mid / front layers; door paper and screen paper take shadow content (a callback or svg string drawn through
  paperShadow at scale 1.0 door / 1.15 screen); the whisk hook outside the door frame throws its shadow on the paper;
  canopy bed, quilt, oil lamp on a stand, dressing table + round bronze mirror on a stand (mirror(view, content) draws a person
  passed in, reversed and toned bronze); courtyard visible through the open door (study window dark).
  props: brush(st), whisk(st = { torn, swing }), whiskStrands(t), sword(), gourd(st = { cork, jump }), lamp(st), candle(st),
  silk(st), stick() - each drawn at a hand point with an angle (grip point marked in the header, so stock/hold.mjs holdProp
  can pin it); flames flicker by t, no glow gradients; heart only as a silhouette shape or a warm red glow from below frame.
RULES: Lechuza look (hand-painted, loving detail, lived-in), whole frame sharp (no blur, no depth of field), no grass
  row, nothing brighter than the subject, NO writing anywhere (no characters on signs, charms, scrolls: scrolls show painted
  mountains only), old China without kitsch (no dragons, no red-and-gold everywhere; warm wood, paper, plaster, grey tile).
  Deterministic (hashes, no Math.random, no clock). Colours only from the look module.
WRITE FIRST: your first own file within ~10 tool calls.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip <task>" -- <own>; never push.
MACHINE: shared checkout, other builders commit their own files in parallel; one heavy render at a time.
DONE WHEN: contact sheets JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/painted-skin/sheets/set-bedroom.jpg
  (every S3 view, lamp on / low / out, dawn, door shut / open, a test shadow on door and screen) and sheets/props.jpg (each
  prop at hero size + in a stock hand); looked at once next to the keys and fixed what read wrong (network mount: write,
  re-read ~10 s later).
OUT OF SCOPE: people, the demon, the skins, shots, sound.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
