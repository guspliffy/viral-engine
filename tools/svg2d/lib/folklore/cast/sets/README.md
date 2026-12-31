# Folklore set bank (new; the old coded bank is `lib/folklore/sets.mjs`, untouched)
One file per set: `cast/sets/<name>.mjs`. A set draws a room as depth layers cut from an approved plate, with living parts; a video only places actors.
- **cabin.mjs**: the night cabin (Codex plate from Jonny's cabin sheet). Usage and every argument are in its header comment.
  `cabinSet({ t, cam: {z,x,y}, door }) -> { back, mid, front, light, A }`, plus `camXform(cam, d)`, `lightAt`, `figureFilter`, anchors `A` (stool top, doorway, rug, hearth, window, lantern, `floor.scaleAt(y)` for perspective).
- Kelpie sets (Codex plates in `/mnt/project-files/base-folklore/sets/kelpie-plates/`, brief BRIEF.md there; layers WebP IN GIT under `assets/folklore-sets/<name>/`, farm-safe). Each header comment lists args, layer order and anchors:
  - **loch-shore.mjs** `lochShoreSet({t, cam, night})` (night 0 dusk .. 1 night); `S.wade({svg, x, surfaceY, depth: "knee"|"waist"|"chest"|"chin"|px, height, t})` puts any figure into the black water; `A.water`, `A.ground.scaleAt`.
  - **underwater.mjs** `underwaterSet({t, cam, dim})`; `S.sink({svg, x, y, t, bob})` tints + fogs a figure by depth.
  - **croft-door-view.mjs** `croftDoorViewSet({t, cam})`: inside the open door looking down to the gate, hill and loch; split layers so actors go at the gate / far loch / threshold (`xf.*`); `A.threshold`, `A.gate`, `A.lochFar`, `A.path.at(u)`.
  - **croft-outside.mjs** `croftOutsideSet({t, cam, door})`: cottage, door opens inward with a light wedge; `A.doorway`, `A.gateFront`.
  - **hill-path.mjs** `hillPathSet({t, cam})`: looking down the slope to the loch; `A.path.at(u)` {x, y, scale}, u 0 near .. 1 loch.
  - Proofs: `proof/*-proof.mjs` -> `/mnt/project-files/base-folklore/sets/kelpie-proof/`.
- Layers are PNGs in `/mnt/project-files/base-folklore/sets/cabin/` (not in git). Rebuild: `sh tools/svg2d/lib/folklore/cast/sets/prep-cabin.sh` (ESRGAN x4 once, then `prep-cabin-layers.py`: deterministic cuts with the wall filled 30 px behind every cut piece, plus a hole test over shifts of +-20 px).
- Draw order: `back + mid + <g transform=camXform(cam)> actors </g> + front + light`. Actors stand in the 1.0 plane (the floor), so their feet never slide on a camera move.
- Proof: `testclip/make.mjs` (Mama + Resi, pan + push) -> `/mnt/project-files/base-folklore/testclip/cabin-test-v4*`.
- NIGHT LOOK (night.mjs, Fable check 9 Dec): wrap a composed outdoor night frame in `gradeNight(svg, k)` (royal blue -> I7 indigo-violet, lamps kept); outdoor figureFilters start with `moonTint` (people ~25 % darker + bluer in moonlight).
- RULE (Jonny 9 Dec): water is ALWAYS visibly moving (travelling crests, shimmering reflections, ripples), in every set and shot; a still water plate is a bug.
- New set = a plate + polygons + a `<name>.mjs` with the same return shape (`back, mid, front, light, A`).
