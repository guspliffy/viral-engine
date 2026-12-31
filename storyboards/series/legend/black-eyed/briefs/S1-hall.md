TASK S1: the HALL itself: one set drawn through the world camera in every view (walls, floor, ceiling, stairs, lamps, loved things).
stage: design
WHY: the whole film happens in this one American hall: warm, small, loved, safe until the door opens. It must look like the
painted pictures: faded leaf wallpaper, plank floor, green woodwork, brass, a braided rug.
TARGET: the layout is fixed (BW, greybox-views.jpg). Look once at C/design/ref/key-I5.small.jpg (STEP view), key-I4.small.jpg (WINDOW view, but
OUR window is right of the door: mirrored), key-I1.small.jpg (DOOR-SIDE).
DESIGN: C/design/DESIGN.md sections 3 + 4. READ: C/briefs/COMMON.md; legend-bek-world.mjs (whole); legend-bek-look.mjs (whole);
legend-bek-greybox.mjs (whole, the working example of drawing with the camera); tools/svg2d/lib/legend-kuchi-home.mjs lines 1-140 (a finished set of
the same kind: light3, shade, depth order) and more as slices; tools/svg2d/lib/folklore/light.mjs lines 1-40.
OWN: tools/svg2d/lib/legend-bek-hall.mjs, legend-bek-hall-proof.mjs, C/proof/hall-views.mjs.
BUILD `hall(view, t, o)` -> { back, floor, mid, front, light, at, cam, k }: (view = name or view object; it honours view.cut)
- back: ceiling with boards, south + north walls (two-tone stripes, faded leaves, dado, skirting), east wall, the front wall AROUND the door and window
  openings (another builder draws door, window, casings and the outside: leave true holes there; order in a frame: outside -> hall.back ->
  door / window -> people), the stairs (treads, balusters, newel post with a knob, a runner), back door in the north wall (o.knob 0..1 turns its brass
  knob, shot 9), the closet door from outside (slatted, o.closet 0..1 open), floor planks, braided rug.
- loved things at their PLAN places: boots in three sizes, the sled, the height chart scratched in the door post (marks only, no numbers), a child's
  drawing taped up (a house, two figures), a glove dish on the shelf, Mom's EMPTY coat hook beside two full ones, a wall clock without numerals, a framed leaf.
- lamps L1, L2, L3 (key-I4's dome shade) with o.lamps = [l1, l2, l3] 0..1: each lights its own wall patch, floor pool (floorPool) and the shades of the
  surfaces round it; at 0 the moon from the open door takes over (o.moon 0..1, a blue floor path from the door to the closet). o.snowIn 0..1 =
  snow blown over the floor (27-35). o.wind 0..1 swings drawing, gloves, coats a little.
- light: screen-blend layer; at: screen points (px, s) of every PLAN thing and lamp; k(x, y, h) px per cm.
- Things nearer than 90 cm to the camera go to front, or are left out if they would hide a face spot of that view.
MOTION: warm air: lamp flicker <= 3 %, dust 6-10 motes; nothing swims.
DONE WHEN: sheet hall-views.jpg (every BW view at its shot's mood, stock ghosts at the spots; + LONG-W at lamps [1,1,1], [0,1,1], [0,0,1], [0,0,0]) looked at once beside
the pictures; each frame <= 250 KB; printed table view -> KB, mean luminance (30-45 % lamp, >= 22 % dark); limbgate not needed (no people).
OUT OF SCOPE: front door leaf, chain, bolt, casings, window, porch, snow (S2); inside of the closet (S3); telephone + props in hands (P1); people.
