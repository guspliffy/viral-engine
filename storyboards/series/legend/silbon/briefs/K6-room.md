TASK K6: paint S2, the inside of the bahareque house at night, and the door-crack views: legend-silbon-room.mjs.
WHY: shots 6-30 (most of the video) happen here: the barred door and its crack (his fingers come through, the chili slap),
the two hammocks along the back wall, the dark GAP between the wall top and the thatch where he comes in, the thatch that
sags, the candle that dies, then blue moonlight through the gap on a long row of bones. Lechuza look, loving detail (cane
lattice where the mud fell off, whitewash to 150 cm, rafters and bejuco ties, broom arcs on the earth floor, saint print,
tinaja, hat and cuatro on the wall), warm candle against moon blue, whole frame sharp, no lettering, no radial glow.
DESIGN: storyboards/series/legend/silbon/design/DESIGN-SETS.md sections 1 ("S2 inside", "S3 plain"), 2, 3 AND the "Director
  overrides" at the end; the S2 LAYOUT and re-framed views are in K4's legend-silbon-world.mjs (PLAN, ANCHORS, VIEWS: they win).
  Look targets: design/ref/key-I5.full.jpg and key-I9.full.jpg (NOTE: I9's back wall reads half outdoors: it is a WHOLE
  bahareque wall with a gap under the thatch, the sky only shows through the gap). Chilies hang ONLY over the door.
READ: DESIGN-SETS.md sections 1-3 + overrides; the two keys; tools/svg2d/lib/legend-silbon-look.mjs and legend-silbon-world.mjs
  headers (import them); tools/svg2d/lib/legend-kishi-room.mjs lines 1-30 + 59-142 (door planks, crack, crackViews/crackMask);
  tools/svg2d/lib/folklore/light.mjs header (floorPool for the candle pool and the moon band). The room moonlight uses the
  world's MOON_ROOM (a steeper painter's cheat, so the pale band lands on the bone row); also lay a soft cold floorPool over the row. More only as grep -n + <= 60-line slices.
  The plain beyond the crack: import plain() from legend-silbon-porch.mjs (K5, being written in parallel); until it exists use
  a flat moonlit band and switch when it lands (check with git log -- tools/svg2d/lib/legend-silbon-porch.mjs).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create only these):
  - tools/svg2d/lib/legend-silbon-room.mjs: room(view, t, o) -> { back, mid, front, light, at, cam, k } for every S2 view
    (back = walls, gap with gapSky, rafters, thatch underside with the sag (o.sag cm) + falling dust; mid = door, bar brackets,
    posts, table; front = anything nearer than people; light = candle floorPool (o.candle 0..1 + flicker), moon band on the floor
    (moonLine from the world) and the cold wash under the gap), crack(view, t, o) for H-CRACK / C-CRACK (plank masks with the
    ragged slit; the plain beyond; o.fingers hook = an anchor where his fingertips enter), the door (bar slot anchors, ají nail
    anchor), and a wallTop front piece so his gap moves can be layered (wall top in front of his chest, thatch fringe over his brim).
  - tools/svg2d/lib/legend-silbon-room-proof.mjs: board drawing each S2 view at candle 1 / threat .4 and candle 0 / threat 1,
    with grey stand-ins (two hammock curves, 12-hh figure in the gap pose, 5-hh child, 6.5-hh elder) so scale reads.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K6 silbon" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
MACHINE: shared; keep renders small, one at a time.
CONTRACT: a usage header at the top (every export, units, options with defaults, which layer goes where). Deterministic.
DONE WHEN:
- sheet JPG (long edge <= 1600) /mnt/project-files/videos/folklore-legend/silbon/sheets/set-room.jpg (network mount: write,
  then re-read ~10 s later); you looked at it once next to key-I5 / key-I9 and fixed what read wrong.
- luminance per view logged against DESIGN-SETS 2 (ROOM 30-36 %, CRACK 26-32 %, BLUE 22-28 %).
OUT OF SCOPE: the porch (K5), the small props (K7: ají string, tin plate, candle flame, bones, tinaja), the hammocks (stock,
  K3), people, the creature, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
