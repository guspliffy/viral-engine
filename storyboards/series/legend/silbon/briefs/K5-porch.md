TASK K5: paint S1, the porch (corredor) of a palm-thatched llanos house at night + the moonlit plain: legend-silbon-porch.mjs.
WHY: shots 1-5 (the first 8 s) happen here: frame 0 is the giant bent under the eave behind the whistling girl in her
hammock, then he rises past the roof against the huge moon. These are the strongest images of the video and decide if
viewers stay. Lechuza look, loving hand-painted detail (thatch strand by strand, whitewash, mended things, flowers in
tins), a real Llanos home cared for, no poverty props, whole frame sharp, no front grass, no lettering, no radial glow.
DESIGN: storyboards/series/legend/silbon/design/DESIGN-SETS.md sections 0, 1 ("S1 corredor"), 2, 3 (P-YARD, P-GIRL, P-LOW,
  P-RUN). Look targets: design/ref/key-I1.full.jpg (frame 0) and key-I2.full.jpg (the rise; NOTE: he must rise from BEHIND
  the eave, never stand ON the roof: the roof is between camera and his legs or his feet are on the yard beyond it).
READ: DESIGN-SETS.md sections 0-3; the two keys; tools/svg2d/lib/legend-silbon-look.mjs and legend-silbon-world.mjs headers
  (K4, the plan, camera, VIEWS, ANCHORS, lightTimeline: import them, never copy); tools/svg2d/lib/legend-mexico.mjs lines
  92-117 (sky + moon); tools/svg2d/lib/legend-kishi-yard.mjs lines 1-30 + 106-130 + 308-380 (ridge, thatch painting).
  tools/svg2d/lib/folklore/light.mjs header (floorPool for the doorway spill). More only as grep -n + <= 60-line slices.
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create only these):
  - tools/svg2d/lib/legend-silbon-porch.mjs: porch(view, t, o) -> { back, mid, front, light, at, cam, k } (back = sky, moon,
    plain, morichal, fence, corral, house wall + lit doorway; mid = posts, hammock anchors/ropes as ANCHOR points (the hammock
    itself is the stock hammock(): K3, tools/svg2d/lib/folklore/stock/hammock.mjs, draw it in your proof if it exists, else a
    grey curve); front = the eave + thatch fringe that can go OVER him (shot 1-3) and the roof edge he rises behind (shot 4);
    light = doorway warm wedge floorPool (under people), moonlit yard edge), plain(view, t, o) (the plain + morichal + moon +
    far tree line, reusable by the crack view), and the props of S1 (saddle on rack, soga, tins on bench, tapara, broom).
  - tools/svg2d/lib/legend-silbon-porch-proof.mjs: board drawing each S1 view at threat 0 and .9, with grey stand-ins (12-hh
    figure at his marks, 5-hh child seated in the hammock spot) so scale reads.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K5 silbon" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
MACHINE: shared; keep renders small, one at a time.
CONTRACT: a usage header at the top (every export, units, options with defaults, which layer goes where). Deterministic.
DONE WHEN:
- sheet JPG (long edge <= 1600) /mnt/project-files/videos/folklore-legend/silbon/sheets/set-porch.jpg (network mount: write,
  then re-read ~10 s later); you looked at it once next to key-I1 / key-I2 and fixed what read wrong.
- luminance per view logged against DESIGN-SETS 2 (PORCH 28-38 %); node tools/svg2d/precheck.mjs <proof> clean if it applies.
OUT OF SCOPE: the room (K6), props of the room (K7), people, the creature, the hammock prop, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
