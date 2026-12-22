TASK S2: the FRONT DOOR with chain and bolt, the WINDOW, and everything OUTSIDE (porch, snow night, footprints, snow in the gap).
stage: design
WHY: the door edge is the border of the whole film: gold inside, blue outside. Frame 0 = the door open ONE hand wide with the chain
tight across the middle. 14 shots use the door, 6 the window, and snow falls in all of them.
TARGET: layout fixed in BW (PLAN.DOOR, WINDOW, STEP, PORCH, YARD, leaf(), greybox-views.jpg). Look once at C/design/ref/key-I1.small.jpg (DOOR-SIDE:
chain, brass, leaf edge), key-I4.small.jpg (window), key-I5.small.jpg (open door, porch, moon, fence).
DESIGN: C/design/DESIGN.md sections 3, 4, 5, 7; C/STORY.md rows 1-20, 24, 26, 27, 35. READ: C/briefs/COMMON.md; legend-bek-world.mjs (whole);
legend-bek-look.mjs (whole); legend-bek-greybox.mjs (whole); tools/svg2d/lib/folklore/sets/parts/door.mjs lines 1-60; sets/parts/storm.mjs lines 1-40.
OWN: tools/svg2d/lib/legend-bek-door.mjs, legend-bek-door-proof.mjs, C/proof/shared-door.mjs.
BUILD:
- `outside(view, t, o)` -> { far, porch, near, at }: night sky with a big moon + halo and three hand-cut clouds, fence, two bare trees, snow yard with blue
  shadows, snowy porch with two carved posts and rail, the doorstep (a clear bright line at x = 0). Falling snow in 3 depth layers, ~70 flakes, always moving
  (o.wind -1..1), near flakes never over a face box given in o.faces. o.prints: "one" (ONE line of boot prints leading away, 14) | "two" (35) | 0. o.heap 0..1.
- `door(view, t, o)` -> { behind, leaf, front, at }: o.open deg (BW.OPEN.chain 8.8, wide 100), the leaf with panels, grain, brass knob, both faces and its edge; casings.
  o.chain "on" | "off" | u 0..1 (slides off its plate and falls, swinging; also by itself, 26) with links drawn one by one, TIGHT at 8.8 deg, hanging in a curve otherwise;
  o.bolt 0..1 slides; o.slam s since a slam (3-frame shudder, snow dust off the casing); o.shake 0..1 knocks (9: leaf jumps 1.5 cm in its frame);
  o.jam 0..1 packed snow in the gap at the floor, o.kick 0..1 it breaks and sprays. at: hand anchors in px: knob, chainPlate, chainEnd, boltKnob, leafHands (two push points at h 100 and
  124), freeEdge top/bottom, gap centre, stepLine.
- `win(view, t, o)` -> { glass, frame, at }: six panes, snow on the bars, o.shake, o.fog { x, h, r, a } (breath patch, shot 7), o.prints { grow, n } = frost handprints on the OUTSIDE
  of the glass, under the bars (10): import { handprint } from "./folklore/cast/black-eyed.mjs" once it exists (M1 commits it early); until then a plain stand-in behind the same option.
- One documented draw order per view (header table): outside.far, people outside, outside.near, hall.back, door / window, people inside.
DONE WHEN: sheet door-views.jpg (DOOR-SIDE at open 8.8 / 4 / 0, DOOR-FACES, SIDE-WIDE, WINDOW with prints grow 0 / .5 / 1, WINDOW-OUT with prints "one", STEP + STEP-LOW wide open, CLOSET-SLIT,
the chain falling in 6 steps) looked at once beside the pictures; C/proof/shared-door.mjs plays every option over its range at 12 fps incl. open -> slam -> bolt -> chain; frames <= 250 KB.
OUT OF SCOPE: hall walls and furniture (S1), people, closet (S3), breath and blanket (P1).
