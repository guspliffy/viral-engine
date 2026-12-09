# Crime set bank (new; the old coded halls and streets in `lib/crime/sets-*.mjs` stay untouched)
Same pattern as folklore's cabin and Kelpie sets (`lib/folklore/cast/sets/`, not edited): a set draws a room as depth layers cut from an approved Codex plate (Round 3, `design/CODEX-PANELS.md`),
with living parts; a video only places actors. One file per set; usage, arguments, layers, anchors, camera limits and light are in each header comment.
`<name>Set({ t, cam: {z,x,y} }) -> { back, mid, [mid2 | counter], front, light, xf: { ground }, shadow, defs, A }`, plus `camXform`, `lightAt`, `figureFilter`, anchors `A` (frame px 1080x1920, camera 0, `A.floor.scaleAt(y)` = adult head px).
Draw order: `back + mid + <g transform=xf.ground> actors </g> + (mid2) + front + light`. A piece a person stands behind goes in `mid2` / `counter` (draw after the actor); in front of them in `front`.
- **hall-wide.mjs** `hallWideSet`: records hall from 2.2 m; floor, counter (+ `S.counter` for a clerk behind it), stair foot + rail line, desk, shelves; handrail in `front`.
- **hall-stair.mjs** `hallStairSet`: stair with copper handrail; `A.stair.treads[i]` (front lip lines, rise, head), `A.stair.at(i,u)`, `A.stair.climb(i)` (Teller stair key placed with the grip ON the rail), `A.rail`.
- **hall-aisle.mjs** `hallAisleSet`: knee-high shelf board lip `A.shelf.board.lip` (kneel keys), near upright in `front`, side table.
- **hall-desk.mjs** `hallDeskSet`: desk top line, chair seat point and back; chair in `mid`, desk body in `mid2` (the sitter sits between them).
- **hall-carry.mjs** `hallCarrySet`: aisle centre line `A.aisle.at(u)` near -> far with head px; near uprights in `front`.
- **hall-counter.mjs** `hallCounterSet`: counter top line, `A.spots` (giver / taker facing each other, clerk behind + customer in front); pendant in `back` (sways, glows).
- **street.mjs** `streetSet`: rainy dusk; sidewalk walk line `A.walk.at(u)`, rain in 3 depth layers, ripples, glow pulses, `S.reflect(svg, x, y, t)` wet reflection of a figure.
- **common.mjs** shared helpers (copied in shape from cabin.mjs: camXform, rng, glows, shafts, motes, rain, ripples, reflection); **proof-render.mjs**, **proof.mjs** (see below).
- Layers: WebP with alpha IN GIT under `assets/crime-sets/<name>/` (+ `layers.json`), farm-safe. Rebuild: `sh tools/svg2d/lib/crime/sets/prep-crime-sets.sh [name ...]` (Lanczos x2.3 of the plate to 2160x3840, then
  `prep-<name>-layers.py` using `prep_common.py`: deterministic cuts with the wall filled behind every cut piece, and a hole test over camera pushes / pans). Upscale: Real-ESRGAN anime x4 was compared on hall-wide and
  flattened the painted wood grain and tile speckle into plastic with hard outlines; plain Lanczos kept the paint, so Lanczos is used.
- Proof: `node tools/svg2d/lib/crime/sets/proof.mjs` -> `/mnt/project-files/videos/old-cartoon/crime-base/plates-sets.jpg`, `plates-sets-motion.jpg`, `plates-sets-actors.jpg` (+ `sets-actors/*.png` full size).
