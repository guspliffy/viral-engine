# Folklore set bank (new; the old coded bank is `lib/folklore/sets.mjs`, untouched)
One file per set: `cast/sets/<name>.mjs`. A set draws a room as depth layers cut from an approved plate, with living parts; a video only places actors.
- **cabin.mjs**: the night cabin (Codex plate from Jonny's cabin sheet). Usage and every argument are in its header comment.
  `cabinSet({ t, cam: {z,x,y}, door }) -> { back, mid, front, light, A }`, plus `camXform(cam, d)`, `lightAt`, `figureFilter`, anchors `A` (stool top, doorway, rug, hearth, window, lantern, `floor.scaleAt(y)` for perspective).
- Layers are PNGs in `/mnt/project-files/base-folklore/sets/cabin/` (not in git). Rebuild: `sh tools/svg2d/lib/folklore/cast/sets/prep-cabin.sh` (ESRGAN x4 once, then `prep-cabin-layers.py`: deterministic cuts with the wall filled 30 px behind every cut piece, plus a hole test over shifts of +-20 px).
- Draw order: `back + mid + <g transform=camXform(cam)> actors </g> + front + light`. Actors stand in the 1.0 plane (the floor), so their feet never slide on a camera move.
- Proof: `testclip/make.mjs` (Mama + Resi, pan + push) -> `/mnt/project-files/base-folklore/testclip/cabin-test-v4*`.
- New set = a plate + polygons + a `<name>.mjs` with the same return shape (`back, mid, front, light, A`).
